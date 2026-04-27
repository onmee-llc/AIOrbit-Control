/**
 * GitHub Actions Workflows API endpoint.
 *
 * GET /api/workflows             — List recent workflow runs
 * GET /api/workflows/:runId      — Single run with jobs/steps
 *
 * Requires GITHUB_TOKEN environment variable with repo:actions read scope.
 */

import {onRequest} from 'firebase-functions/v2/https';
import {defineString} from 'firebase-functions/params';
import {WorkflowRun, WorkflowJob, WorkflowStep} from '../types/workflow';

const githubToken = defineString('GITHUB_TOKEN', {
  description: 'GitHub personal access token with actions:read scope',
  default: '',
});

const githubRepo = defineString('GITHUB_REPO', {
  description: 'GitHub repo in owner/repo format',
  default: 'AIO-Orbit/AIOrbit-Control',
});

const GH_API = 'https://api.github.com';

async function ghFetch(path: string): Promise<unknown> {
  const token = githubToken.value();
  if (!token) throw new Error('GITHUB_TOKEN not configured');

  const res = await fetch(`${GH_API}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub API ${res.status}: ${body}`);
  }
  return res.json();
}

export const githubWorkflows = onRequest({cors: true}, async (req, res) => {
  const segments = req.path.replace(/^\//, '').split('/').filter(Boolean);

  if (req.method !== 'GET') {
    res.status(405).json({error: 'Method not allowed'});
    return;
  }

  if (segments.length === 0) {
    return handleListRuns(req, res);
  }

  if (segments.length === 1) {
    return handleGetRun(segments[0], res);
  }

  res.status(404).json({error: 'Not found'});
});

async function handleListRuns(
  req: import('firebase-functions/v2/https').Request,
  res: import('express').Response,
): Promise<void> {
  const perPage = Number(req.query.per_page) || 15;
  const repo = githubRepo.value();

  try {
    const data = (await ghFetch(
      `/repos/${repo}/actions/runs?per_page=${perPage}&status=completed`,
    )) as {workflow_runs: Array<Record<string, unknown>>};

    const runs: Omit<WorkflowRun, 'jobs'>[] = (data.workflow_runs ?? []).map(
      (r: Record<string, unknown>) => ({
        id: r.id as number,
        name: r.name as string,
        status: r.status as WorkflowRun['status'],
        conclusion: r.conclusion as WorkflowRun['conclusion'],
        branch: (r.head_branch as string) ?? '',
        event: r.event as string,
        runNumber: r.run_number as number,
        createdAt: r.created_at as string,
        updatedAt: r.updated_at as string,
        htmlUrl: r.html_url as string,
      }),
    );

    res.json({runs});
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(502).json({error: msg});
  }
}

async function handleGetRun(
  runId: string,
  res: import('express').Response,
): Promise<void> {
  const repo = githubRepo.value();

  try {
    const [runData, jobsData] = await Promise.all([
      ghFetch(`/repos/${repo}/actions/runs/${runId}`) as Promise<Record<string, unknown>>,
      ghFetch(`/repos/${repo}/actions/runs/${runId}/jobs`) as Promise<{
        jobs: Array<Record<string, unknown>>;
      }>,
    ]);

    const jobs: WorkflowJob[] = (jobsData.jobs ?? []).map(
      (j: Record<string, unknown>) => ({
        id: j.id as number,
        name: j.name as string,
        status: j.status as WorkflowJob['status'],
        conclusion: j.conclusion as WorkflowJob['conclusion'],
        startedAt: (j.started_at as string) ?? null,
        completedAt: (j.completed_at as string) ?? null,
        steps: ((j.steps as Array<Record<string, unknown>>) ?? []).map(
          (s: Record<string, unknown>) => ({
            name: s.name as string,
            status: s.status as WorkflowStep['status'],
            conclusion: (s.conclusion as WorkflowStep['conclusion']) ?? null,
            number: s.number as number,
            startedAt: (s.started_at as string) ?? null,
            completedAt: (s.completed_at as string) ?? null,
          }),
        ),
      }),
    );

    const run: WorkflowRun = {
      id: runData.id as number,
      name: runData.name as string,
      status: runData.status as WorkflowRun['status'],
      conclusion: runData.conclusion as WorkflowRun['conclusion'],
      branch: (runData.head_branch as string) ?? '',
      event: runData.event as string,
      runNumber: runData.run_number as number,
      createdAt: runData.created_at as string,
      updatedAt: runData.updated_at as string,
      htmlUrl: runData.html_url as string,
      jobs,
    };

    res.json(run);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(502).json({error: msg});
  }
}
