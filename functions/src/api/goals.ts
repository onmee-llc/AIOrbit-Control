/**
 * Goals API endpoint.
 *
 * GET    /api/goals?siteId=x   — List goals (all or per site)
 * POST   /api/goals             — Create a goal
 * PUT    /api/goals/:id         — Update a goal
 */

import {onRequest} from 'firebase-functions/v2/https';
import {
  getGoalsBySite,
  getAllGoals,
  createGoal,
  updateGoal,
} from '../lib/firestore';
import * as admin from 'firebase-admin';

export const goals = onRequest({cors: true}, async (req, res) => {
  const path = req.path.replace(/^\/+|\/+$/g, '');
  const goalId = path || null;

  try {
    // GET — list goals
    if (req.method === 'GET') {
      const siteId = req.query.siteId as string | undefined;
      const items = siteId ? await getGoalsBySite(siteId) : await getAllGoals();
      res.json({goals: items});
      return;
    }

    // POST — create goal
    if (req.method === 'POST' && !goalId) {
      const {siteId, metric, label, target, current, baseline, period, periodStart, periodEnd} = req.body ?? {};
      if (!siteId || !metric || target == null) {
        res.status(400).json({error: 'siteId, metric, target required'});
        return;
      }

      const now = admin.firestore.Timestamp.now();
      const progress = target > 0 ? Math.min(1, (current || 0) / target) : 0;
      const status = progress >= 1 ? 'exceeded' : progress >= 0.7 ? 'on_track' : progress >= 0.4 ? 'at_risk' : 'behind';

      const id = await createGoal({
        siteId,
        metric,
        label: label || metric,
        target: Number(target),
        current: Number(current) || 0,
        baseline: Number(baseline) || 0,
        period: period || 'monthly',
        periodStart: periodStart || '',
        periodEnd: periodEnd || '',
        status,
        progress,
        createdAt: now,
        updatedAt: now,
      });

      res.status(201).json({id});
      return;
    }

    // PUT — update goal
    if (req.method === 'PUT' && goalId) {
      const data = req.body ?? {};
      // Recompute status/progress if current or target changed
      if (data.current != null || data.target != null) {
        const t = Number(data.target ?? 0);
        const c = Number(data.current ?? 0);
        if (t > 0) {
          data.progress = Math.min(1, c / t);
          data.status = data.progress >= 1 ? 'exceeded' : data.progress >= 0.7 ? 'on_track' : data.progress >= 0.4 ? 'at_risk' : 'behind';
        }
      }
      await updateGoal(goalId, data);
      res.json({ok: true});
      return;
    }

    res.status(405).json({error: 'Method not allowed'});
  } catch (err) {
    console.error('[Goals API]', err);
    res.status(500).json({error: 'Internal server error'});
  }
});
