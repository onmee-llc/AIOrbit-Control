/**
 * Alerts API endpoint.
 *
 * GET    /api/alerts?siteId=x&status=active  — List alerts
 * POST   /api/alerts                          — Create alert
 * PUT    /api/alerts/:id                      — Update (acknowledge/resolve)
 *
 * --- Alert Rules ---
 * GET    /api/alerts/rules?siteId=x           — List rules
 * POST   /api/alerts/rules                    — Create rule
 * PUT    /api/alerts/rules/:id                — Update rule
 * DELETE /api/alerts/rules/:id                — Delete rule
 */

import {onRequest} from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import {
  createAlert,
  getAlertsBySite,
  getActiveAlerts,
  getAllAlerts,
  updateAlert,
  getAlertRules,
  createAlertRule,
  updateAlertRule,
  deleteAlertRule,
} from '../lib/firestore';

export const alerts = onRequest({cors: true}, async (req, res) => {
  const path = req.path.replace(/^\/+|\/+$/g, '');
  const segments = path.split('/');

  try {
    // --------------- Rules sub-resource ---------------
    if (segments[0] === 'rules') {
      const ruleId = segments[1] || null;

      if (req.method === 'GET') {
        const siteId = req.query.siteId as string | undefined;
        const rules = await getAlertRules(siteId);
        res.json({rules});
        return;
      }

      if (req.method === 'POST' && !ruleId) {
        const {siteId, metric, operator, threshold, level, enabled} = req.body ?? {};
        if (!siteId || !metric || !operator || threshold == null) {
          res.status(400).json({error: 'siteId, metric, operator, threshold required'});
          return;
        }
        const id = await createAlertRule({
          siteId,
          metric,
          operator,
          threshold: Number(threshold),
          level: level || 'warning',
          enabled: enabled !== false,
          createdAt: admin.firestore.Timestamp.now(),
        });
        res.status(201).json({id});
        return;
      }

      if (req.method === 'PUT' && ruleId) {
        await updateAlertRule(ruleId, req.body ?? {});
        res.json({ok: true});
        return;
      }

      if (req.method === 'DELETE' && ruleId) {
        await deleteAlertRule(ruleId);
        res.json({ok: true});
        return;
      }

      res.status(405).json({error: 'Method not allowed'});
      return;
    }

    // --------------- Alerts ---------------
    const alertId = segments[0] || null;

    if (req.method === 'GET') {
      const siteId = req.query.siteId as string | undefined;
      const status = req.query.status as string | undefined;
      const limit = Math.min(100, Number(req.query.limit) || 50);

      let items;
      if (status === 'active') {
        items = await getActiveAlerts(limit);
      } else if (siteId) {
        items = await getAlertsBySite(siteId, limit);
      } else {
        items = await getAllAlerts(limit);
      }
      res.json({alerts: items});
      return;
    }

    if (req.method === 'POST' && !alertId) {
      const {siteId, level, trigger, title, message, metric, thresholdValue, actualValue} = req.body ?? {};
      if (!siteId || !title) {
        res.status(400).json({error: 'siteId, title required'});
        return;
      }
      const id = await createAlert({
        siteId,
        level: level || 'info',
        status: 'active',
        trigger: trigger || 'manual',
        title,
        message: message || '',
        metric,
        thresholdValue,
        actualValue,
        createdAt: admin.firestore.Timestamp.now(),
      });
      res.status(201).json({id});
      return;
    }

    if (req.method === 'PUT' && alertId) {
      const data = req.body ?? {};
      if (data.status === 'acknowledged') {
        data.acknowledgedAt = admin.firestore.Timestamp.now();
      }
      if (data.status === 'resolved') {
        data.resolvedAt = admin.firestore.Timestamp.now();
      }
      await updateAlert(alertId, data);
      res.json({ok: true});
      return;
    }

    res.status(405).json({error: 'Method not allowed'});
  } catch (err) {
    console.error('[Alerts API]', err);
    res.status(500).json({error: 'Internal server error'});
  }
});
