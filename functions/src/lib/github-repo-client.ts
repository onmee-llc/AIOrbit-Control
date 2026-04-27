/**
 * GitHub Repo Client — reads/writes files in sub-agent repos.
 *
 * Used by the Master Agent to:
 * 1. PULL agent-status.json from each sub-repo
 * 2. PUSH directives back into sub-repo agent-status.json
 */

import {defineString} from 'firebase-functions/params';
import {AgentStatus, Directive} from '../types/master-agent';

const githubToken = defineString('GITHUB_TOKEN', {
  description: 'GitHub PAT with repo read/write access',
});

const GITHUB_API = 'https://api.github.com';

// Standard path where sub-agents publish their status
const AGENT_STATUS_PATH = 'content-pipeline/agent-status.json';

// ---------------------------------------------------------------------------
// Generic GitHub API helpers
// ---------------------------------------------------------------------------

async function githubFetch(url: string, options: RequestInit = {}): Promise<Response> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${githubToken.value()}`,
      'Accept': 'application/vnd.github.v3+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.headers || {}),
    },
  });
  return res;
}

/**
 * Read a JSON file from a GitHub repo (via Contents API).
 */
async function readRepoFile<T>(repo: string, path: string, branch = 'main'): Promise<{content: T; sha: string} | null> {
  const url = `${GITHUB_API}/repos/${repo}/contents/${encodeURIComponent(path)}?ref=${branch}`;
  const res = await githubFetch(url);

  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  }

  const data = await res.json() as {content: string; sha: string; encoding: string};
  const decoded = Buffer.from(data.content, 'base64').toString('utf-8');
  return {content: JSON.parse(decoded) as T, sha: data.sha};
}

/**
 * Write/update a JSON file in a GitHub repo (via Contents API).
 */
async function writeRepoFile(
  repo: string,
  path: string,
  content: unknown,
  message: string,
  sha?: string,
  branch = 'main',
): Promise<void> {
  const url = `${GITHUB_API}/repos/${repo}/contents/${encodeURIComponent(path)}`;
  const body: Record<string, unknown> = {
    message,
    content: Buffer.from(JSON.stringify(content, null, 2)).toString('base64'),
    branch,
  };
  if (sha) body.sha = sha;

  const res = await githubFetch(url, {
    method: 'PUT',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`GitHub write failed ${res.status}: ${await res.text()}`);
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Pull agent-status.json from a sub-agent repo.
 * Returns null if the file doesn't exist yet.
 */
export async function pullAgentStatus(repo: string): Promise<{status: AgentStatus; sha: string} | null> {
  const result = await readRepoFile<AgentStatus>(repo, AGENT_STATUS_PATH);
  if (!result) return null;
  return {status: result.content, sha: result.sha};
}

/**
 * Pull agent-status.json from multiple repos in parallel.
 */
export async function pullAllAgentStatuses(repos: string[]): Promise<Record<string, AgentStatus>> {
  const results: Record<string, AgentStatus> = {};

  const settled = await Promise.allSettled(
    repos.map(async (repo) => {
      const data = await pullAgentStatus(repo);
      if (data) {
        results[data.status.agentId] = data.status;
      } else {
        console.warn(`[Master Agent] No agent-status.json in ${repo}`);
      }
    }),
  );

  for (const r of settled) {
    if (r.status === 'rejected') {
      console.error('[Master Agent] Pull failed:', r.reason);
    }
  }

  return results;
}

/**
 * Push directives into a sub-agent's agent-status.json.
 * Reads current file, merges new directives, writes back.
 */
export async function pushDirectives(
  repo: string,
  newDirectives: Directive[],
): Promise<void> {
  const current = await readRepoFile<AgentStatus>(repo, AGENT_STATUS_PATH);
  if (!current) {
    console.error(`[Master Agent] Cannot push directives — no agent-status.json in ${repo}`);
    return;
  }

  const status = current.content;
  const existingIds = new Set((status.directives || []).map((d) => d.id));

  // Only add new directives (don't duplicate)
  const merged = [
    ...(status.directives || []),
    ...newDirectives.filter((d) => !existingIds.has(d.id)),
  ];

  status.directives = merged;

  await writeRepoFile(
    repo,
    AGENT_STATUS_PATH,
    status,
    `chore(master-agent): push ${newDirectives.length} directive(s)`,
    current.sha,
  );
}

/**
 * Read recent execution logs from a sub-agent repo.
 */
export async function pullExecutionLog(repo: string): Promise<unknown[] | null> {
  const result = await readRepoFile<unknown[]>(repo, 'logs/agent-execution-log.json');
  return result?.content ?? null;
}

/**
 * Read the marketing report markdown from a sub-agent repo.
 */
export async function pullLatestReport(repo: string): Promise<string | null> {
  // Find the most recent marketing report by listing the logs directory
  const url = `${GITHUB_API}/repos/${repo}/contents/logs?ref=main`;
  const res = await githubFetch(url);
  if (!res.ok) return null;

  const files = await res.json() as Array<{name: string; download_url: string}>;
  const reports = files
    .filter((f) => f.name.startsWith('marketing-report-') && f.name.endsWith('.md'))
    .sort((a, b) => b.name.localeCompare(a.name));

  if (!reports.length) return null;

  const reportRes = await fetch(reports[0].download_url);
  if (!reportRes.ok) return null;
  return reportRes.text();
}
