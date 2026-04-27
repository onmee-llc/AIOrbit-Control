/**
 * Agent Plans API endpoint.
 *
 * GET  /api/agents              — List all plans
 * GET  /api/agents?siteId=X     — Plans for a specific site
 * GET  /api/agents/:planId      — Single plan detail
 * POST /api/agents              — Create new plan
 * PUT  /api/agents/:planId      — Update existing plan
 * GET  /api/agents/:planId/logs — Execution logs for a plan
 */

import {onRequest} from 'firebase-functions/v2/https';
import {
  getAllAgentPlans,
  getAgentPlansBySite,
  getAgentPlan,
  createAgentPlan,
  updateAgentPlan,
  getExecutionLogs,
  getRecentExecutionLogs,
} from '../lib/firestore';

export const agents = onRequest({cors: true}, async (req, res) => {
  const segments = req.path.replace(/^\//, '').split('/').filter(Boolean);
  // segments: [] | [planId] | [planId, 'logs']

  if (req.method === 'GET' && segments.length === 0) {
    return handleList(req, res);
  }

  if (req.method === 'GET' && segments.length === 1 && segments[0] === 'logs') {
    return handleRecentLogs(req, res);
  }

  if (req.method === 'GET' && segments.length === 1) {
    return handleGetPlan(segments[0], res);
  }

  if (req.method === 'GET' && segments.length === 2 && segments[1] === 'logs') {
    return handlePlanLogs(segments[0], req, res);
  }

  if (req.method === 'POST' && segments.length === 0) {
    return handleCreate(req, res);
  }

  if (req.method === 'PUT' && segments.length === 1) {
    return handleUpdate(segments[0], req, res);
  }

  res.status(405).json({error: 'Method not allowed'});
});

async function handleList(
  req: import('firebase-functions/v2/https').Request,
  res: import('express').Response,
): Promise<void> {
  const {siteId} = req.query as Record<string, string>;
  const plans = siteId
    ? await getAgentPlansBySite(siteId)
    : await getAllAgentPlans();
  res.json({plans});
}

async function handleGetPlan(
  planId: string,
  res: import('express').Response,
): Promise<void> {
  const plan = await getAgentPlan(planId);
  if (!plan) {
    res.status(404).json({error: `Plan not found: ${planId}`});
    return;
  }
  res.json(plan);
}

async function handleCreate(
  req: import('firebase-functions/v2/https').Request,
  res: import('express').Response,
): Promise<void> {
  const body = req.body;
  if (!body?.siteId || !body?.name) {
    res.status(400).json({error: 'Missing required fields: siteId, name'});
    return;
  }

  const id = await createAgentPlan({
    siteId: body.siteId,
    version: body.version ?? 1,
    status: body.status ?? 'draft',
    name: body.name,
    description: body.description ?? '',
    keywords: body.keywords ?? [],
    targetMetrics: body.targetMetrics ?? [],
    schedule: body.schedule ?? {frequency: 'daily', nextRun: '', lastRun: null},
    changelog: body.changelog ?? [],
  });

  res.status(201).json({id});
}

async function handleUpdate(
  planId: string,
  req: import('firebase-functions/v2/https').Request,
  res: import('express').Response,
): Promise<void> {
  const existing = await getAgentPlan(planId);
  if (!existing) {
    res.status(404).json({error: `Plan not found: ${planId}`});
    return;
  }

  await updateAgentPlan(planId, req.body);
  res.json({ok: true});
}

async function handlePlanLogs(
  planId: string,
  req: import('firebase-functions/v2/https').Request,
  res: import('express').Response,
): Promise<void> {
  const limit = Number(req.query.limit) || 20;
  const logs = await getExecutionLogs(planId, limit);
  res.json({planId, logs});
}

async function handleRecentLogs(
  req: import('firebase-functions/v2/https').Request,
  res: import('express').Response,
): Promise<void> {
  const limit = Number(req.query.limit) || 50;
  const logs = await getRecentExecutionLogs(limit);
  res.json({logs});
}
