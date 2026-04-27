/**
 * Master Agent Sync — scheduled job that orchestrates all sub-agents.
 *
 * Runs every 6 hours:
 * 1. Pulls agent-status.json from all registered sub-repos
 * 2. Detects anomalies via rules
 * 3. Runs Gemini analysis for cross-platform intelligence
 * 4. Pushes directives back to sub-agents that need attention
 * 5. Stores snapshot in Firestore for dashboard display
 */

import {onSchedule} from 'firebase-functions/v2/scheduler';
import * as admin from 'firebase-admin';
import {pullAllAgentStatuses, pushDirectives} from '../lib/github-repo-client';
import {detectAnomalies, analyzeAgents} from '../lib/master-orchestrator';
import {MasterAgentSnapshot, AgentStatus} from '../types/master-agent';

const db = admin.firestore();

// Registered sub-agent repos — add new platforms here
const SUB_AGENT_REPOS: string[] = [
  'minhhoit/GearPickle',
  'minhhoit/TSSAudio',
  'minhhoit/Onmee',
];

/**
 * Master Agent cron — runs every 6 hours.
 */
export const masterAgentSync = onSchedule(
  {
    schedule: 'every 6 hours',
    timeZone: 'Asia/Ho_Chi_Minh',
    memory: '512MiB',
    timeoutSeconds: 120,
  },
  async () => {
    console.log('[Master Agent] Starting orchestration cycle...');

    // 1. Pull statuses from all sub-repos
    const agents = await pullAllAgentStatuses(SUB_AGENT_REPOS);
    const agentCount = Object.keys(agents).length;
    console.log(`[Master Agent] Pulled ${agentCount}/${SUB_AGENT_REPOS.length} agent statuses`);

    if (agentCount === 0) {
      console.warn('[Master Agent] No agent statuses found — skipping analysis');
      return;
    }

    // 2. Rule-based anomaly detection
    const anomalies = detectAnomalies(agents);
    console.log(`[Master Agent] Detected ${anomalies.length} anomalies`);

    // 3. Gemini cross-platform analysis
    const analysis = await analyzeAgents(agents, anomalies);
    console.log(`[Master Agent] Analysis complete — ${analysis.recommendations.length} recommendations, ${analysis.directives.length} directives`);

    // 4. Store snapshot in Firestore
    const snapshot: MasterAgentSnapshot = {
      collectedAt: admin.firestore.Timestamp.now(),
      agents,
      crossAnalysis: analysis,
    };

    await db.collection('master-agent-snapshots').add(snapshot);
    // Also keep a "latest" doc for fast reads
    await db.collection('master-agent-snapshots').doc('latest').set(snapshot);

    // 5. Push directives to sub-agents that need them
    if (analysis.directives.length > 0) {
      const directivesByAgent = new Map<string, typeof analysis.directives>();

      for (const d of analysis.directives) {
        // Find which repo the directive targets
        const agentId = (d as unknown as {agentId?: string}).agentId;
        if (!agentId) continue;

        const repo = findRepoForAgent(agentId, agents);
        if (!repo) continue;

        if (!directivesByAgent.has(repo)) {
          directivesByAgent.set(repo, []);
        }
        directivesByAgent.get(repo)!.push(d);
      }

      for (const [repo, directives] of directivesByAgent) {
        try {
          await pushDirectives(repo, directives);
          console.log(`[Master Agent] Pushed ${directives.length} directives to ${repo}`);
        } catch (err) {
          console.error(`[Master Agent] Failed to push directives to ${repo}:`, err);
        }
      }
    }

    // 6. Create alerts for critical anomalies
    for (const anomaly of anomalies.filter((a) => a.severity === 'critical')) {
      await db.collection('alerts').add({
        siteId: anomaly.agentId,
        level: 'critical',
        status: 'active',
        trigger: 'anomaly',
        title: `[Master Agent] ${anomaly.type}: ${anomaly.agentId}`,
        message: anomaly.message,
        metric: anomaly.metric || '',
        createdAt: admin.firestore.Timestamp.now(),
      });
    }

    console.log('[Master Agent] Orchestration cycle complete.');
  },
);

function findRepoForAgent(agentId: string, agents: Record<string, AgentStatus>): string | null {
  const status = agents[agentId];
  if (status?.repo) return status.repo;
  // Fallback: match by agentId in repo name
  return SUB_AGENT_REPOS.find((r) => r.toLowerCase().includes(agentId.toLowerCase())) || null;
}
