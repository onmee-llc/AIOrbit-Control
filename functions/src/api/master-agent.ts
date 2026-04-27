/**
 * Master Agent API — exposes orchestrator state to the dashboard.
 *
 * Endpoints:
 * - GET /api/master-agent/status       — Latest snapshot (all agents + analysis)
 * - GET /api/master-agent/history       — Recent snapshots
 * - POST /api/master-agent/run          — Trigger manual orchestration cycle
 * - POST /api/master-agent/directive    — Manually issue a directive to a sub-agent
 */

import {onRequest} from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import {pullAllAgentStatuses, pushDirectives} from '../lib/github-repo-client';
import {detectAnomalies, analyzeAgents} from '../lib/master-orchestrator';
import {Directive, DirectiveType, MasterAgentSnapshot} from '../types/master-agent';

const db = admin.firestore();

export const masterAgent = onRequest(
  {cors: true, memory: '512MiB', timeoutSeconds: 120},
  async (req, res) => {
    const path = req.path.replace(/^\/+|\/+$/g, '');

    try {
      // GET /status — latest snapshot
      if (req.method === 'GET' && (path === 'status' || path === '')) {
        const doc = await db.collection('master-agent-snapshots').doc('latest').get();
        if (!doc.exists) {
          res.json({agents: {}, crossAnalysis: null, message: 'No snapshot yet — trigger a manual run'});
          return;
        }
        res.json(doc.data());
        return;
      }

      // GET /history — recent snapshots
      if (req.method === 'GET' && path === 'history') {
        const limit = Math.min(Number(req.query.limit) || 10, 50);
        const snaps = await db.collection('master-agent-snapshots')
          .orderBy('collectedAt', 'desc')
          .limit(limit + 1) // +1 to skip 'latest' doc if mixed
          .get();

        const items: admin.firestore.DocumentData[] = [];
        snaps.forEach((d) => {
          if (d.id !== 'latest') items.push({id: d.id, ...d.data()});
        });

        res.json({snapshots: items.slice(0, limit)});
        return;
      }

      // POST /run — trigger manual cycle
      if (req.method === 'POST' && path === 'run') {
        const repos = [
          'minhhoit/GearPickle',
          'minhhoit/TSSAudio',
          'minhhoit/Onmee',
        ];

        const agents = await pullAllAgentStatuses(repos);
        const agentCount = Object.keys(agents).length;

        if (agentCount === 0) {
          res.json({success: false, message: 'No agent statuses found in any repo'});
          return;
        }

        const anomalies = detectAnomalies(agents);
        const analysis = await analyzeAgents(agents, anomalies);

        const snapshot: MasterAgentSnapshot = {
          collectedAt: admin.firestore.Timestamp.now(),
          agents,
          crossAnalysis: analysis,
        };

        const docRef = await db.collection('master-agent-snapshots').add(snapshot);
        await db.collection('master-agent-snapshots').doc('latest').set(snapshot);

        // Push directives if any
        for (const d of analysis.directives) {
          const agentId = (d as unknown as {agentId?: string}).agentId;
          if (!agentId) continue;
          const status = agents[agentId];
          if (!status?.repo) continue;
          try {
            await pushDirectives(status.repo, [d]);
          } catch (err) {
            console.error(`Failed to push directive to ${status.repo}:`, err);
          }
        }

        res.json({
          success: true,
          snapshotId: docRef.id,
          agentCount,
          anomalies: anomalies.length,
          recommendations: analysis.recommendations.length,
          directives: analysis.directives.length,
          summary: analysis.summary,
        });
        return;
      }

      // POST /directive — manually issue directive
      if (req.method === 'POST' && path === 'directive') {
        const {agentId, repo, type, priority, instruction, params} = req.body;

        if (!agentId || !repo || !instruction) {
          res.status(400).json({error: 'agentId, repo, and instruction are required'});
          return;
        }

        const validTypes: DirectiveType[] = [
          'adjust_strategy', 'pause_pipeline', 'resume_pipeline',
          'increase_frequency', 'decrease_frequency', 'focus_keyword',
          'drop_keyword', 'investigate', 'custom',
        ];

        const directive: Directive = {
          id: `dir-manual-${Date.now()}`,
          from: 'master-agent',
          issuedAt: new Date().toISOString(),
          priority: ['low', 'medium', 'high', 'critical'].includes(priority) ? priority : 'medium',
          type: validTypes.includes(type) ? type : 'custom',
          instruction: String(instruction),
          params: params || {},
          status: 'pending',
        };

        await pushDirectives(repo, [directive]);

        res.json({success: true, directive});
        return;
      }

      res.status(404).json({error: `Unknown route: ${req.method} /${path}`});
    } catch (err) {
      console.error('[Master Agent API]', err);
      res.status(500).json({error: 'Internal error'});
    }
  },
);
