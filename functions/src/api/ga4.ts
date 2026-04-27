/**
 * GA4 Analytics API endpoint.
 *
 * GET /api/analytics/ga4?siteId=X&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 * GET /api/analytics/ga4/kpi?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 */

import {onRequest} from 'firebase-functions/v2/https';
import {getSiteConfig, getAllSites, getAnalyticsRange, computeChange} from '../lib/firestore';
import {KpiAggregate} from '../types/analytics';

export const ga4 = onRequest({cors: true}, async (req, res) => {
  const path = req.path.replace(/^\//, '');

  if (path === 'kpi') {
    return handleKpi(req, res);
  }
  return handleTimeSeries(req, res);
});

/**
 * Time-series data for a single site.
 */
async function handleTimeSeries(
  req: import('firebase-functions/v2/https').Request,
  res: import('express').Response,
): Promise<void> {
  const {siteId, startDate, endDate} = req.query as Record<string, string>;

  if (!siteId || !startDate || !endDate) {
    res.status(400).json({error: 'Missing required params: siteId, startDate, endDate'});
    return;
  }

  const site = await getSiteConfig(siteId);
  if (!site) {
    res.status(404).json({error: `Site not found: ${siteId}`});
    return;
  }

  const snapshots = await getAnalyticsRange(siteId, startDate, endDate);
  res.json({siteId, startDate, endDate, data: snapshots});
}

/**
 * Aggregated KPI data across all sites (or filtered by siteId).
 *
 * Returns current period totals + percent change vs. prior period.
 */
async function handleKpi(
  req: import('firebase-functions/v2/https').Request,
  res: import('express').Response,
): Promise<void> {
  const {startDate, endDate, siteId} = req.query as Record<string, string>;

  if (!startDate || !endDate) {
    res.status(400).json({error: 'Missing required params: startDate, endDate'});
    return;
  }

  // Calculate prior period of same length
  const start = new Date(startDate);
  const end = new Date(endDate);
  const daysDiff = Math.round((end.getTime() - start.getTime()) / 86400000);
  const priorEnd = new Date(start);
  priorEnd.setDate(priorEnd.getDate() - 1);
  const priorStart = new Date(priorEnd);
  priorStart.setDate(priorStart.getDate() - daysDiff);
  const priorStartStr = priorStart.toISOString().split('T')[0];
  const priorEndStr = priorEnd.toISOString().split('T')[0];

  const sites = siteId ? [await getSiteConfig(siteId)].filter(Boolean) : await getAllSites();

  // Aggregate current and prior periods
  let curSessions = 0, curRevenue = 0, curConversions = 0;
  let prevSessions = 0, prevRevenue = 0, prevConversions = 0;

  for (const site of sites) {
    if (!site) continue;
    const cur = await getAnalyticsRange(site.id, startDate, endDate);
    const prev = await getAnalyticsRange(site.id, priorStartStr, priorEndStr);

    curSessions += cur.reduce((s, r) => s + r.sessions, 0);
    curRevenue += cur.reduce((s, r) => s + r.revenue, 0);
    curConversions += cur.reduce((s, r) => s + r.conversions, 0);
    prevSessions += prev.reduce((s, r) => s + r.sessions, 0);
    prevRevenue += prev.reduce((s, r) => s + r.revenue, 0);
    prevConversions += prev.reduce((s, r) => s + r.conversions, 0);
  }

  const conversionRate = curSessions > 0 ? curConversions / curSessions : 0;
  const prevConvRate = prevSessions > 0 ? prevConversions / prevSessions : 0;
  const roas = curRevenue > 0 ? curRevenue / Math.max(1, curRevenue * 0.25) : 0; // placeholder cost

  const kpi: KpiAggregate = {
    traffic: {
      value: curSessions,
      change: computeChange(curSessions, prevSessions),
      target: 50000,
    },
    revenue: {
      value: curRevenue,
      change: computeChange(curRevenue, prevRevenue),
      target: 15000,
    },
    engagement: {
      value: curSessions, // placeholder — will use engagement metric when available
      change: computeChange(curSessions, prevSessions),
      target: 10000,
    },
    conversion: {
      value: conversionRate,
      change: computeChange(conversionRate, prevConvRate),
      target: 2.5,
    },
    roas: {
      value: roas,
      change: 0,
      target: 4.0,
    },
  };

  res.json(kpi);
}
