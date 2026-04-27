/**
 * Insights API endpoint.
 *
 * POST /api/insights/analyze    — Trigger AI analysis for a site
 * GET  /api/insights?siteId=x   — Retrieve cached insights
 * GET  /api/insights/swot/:id   — SWOT analysis for a site
 * POST /api/insights/compare    — Cross-site comparison
 */

import {onRequest} from 'firebase-functions/v2/https';
import {
  getAnalyticsRange,
  writeInsight,
  getInsightsBySite,
  getRecentInsights,
  writeSWOTAnalysis,
  getSWOTAnalysis,
} from '../lib/firestore';
import {analyzePerformance, generateSWOT, compareSites} from '../lib/llm-analyzer';

export const insights = onRequest({cors: true}, async (req, res) => {
  const path = req.path.replace(/^\/+|\/+$/g, '');
  const segments = path.split('/');

  try {
    // POST /analyze — trigger AI analysis
    if (req.method === 'POST' && segments[0] === 'analyze') {
      return await handleAnalyze(req, res);
    }

    // GET /swot/:siteId
    if (req.method === 'GET' && segments[0] === 'swot' && segments[1]) {
      return await handleGetSWOT(segments[1], res);
    }

    // POST /swot/:siteId — generate fresh SWOT
    if (req.method === 'POST' && segments[0] === 'swot' && segments[1]) {
      return await handleGenerateSWOT(segments[1], req, res);
    }

    // POST /compare
    if (req.method === 'POST' && segments[0] === 'compare') {
      return await handleCompare(req, res);
    }

    // GET / or GET ?siteId=x — list insights
    if (req.method === 'GET') {
      return await handleList(req, res);
    }

    res.status(405).json({error: 'Method not allowed'});
  } catch (err) {
    console.error('[Insights API]', err);
    res.status(500).json({error: 'Internal server error'});
  }
});

// ---------------------------------------------------------------------------

async function handleAnalyze(
  req: import('express').Request,
  res: import('express').Response,
): Promise<void> {
  const {siteId, startDate, endDate} = req.body ?? {};
  if (!siteId || !startDate || !endDate) {
    res.status(400).json({error: 'siteId, startDate, endDate required'});
    return;
  }

  const data = await getAnalyticsRange(siteId, startDate, endDate);
  if (!data.length) {
    res.status(404).json({error: 'No analytics data for the given range'});
    return;
  }

  const insights = await analyzePerformance(siteId, data);

  // Persist insights to Firestore
  const ids: string[] = [];
  for (const insight of insights) {
    const id = await writeInsight(insight);
    ids.push(id);
  }

  res.json({count: ids.length, ids, insights});
}

async function handleList(
  req: import('express').Request,
  res: import('express').Response,
): Promise<void> {
  const siteId = req.query.siteId as string | undefined;
  const limit = Math.min(50, Number(req.query.limit) || 20);

  const items = siteId
    ? await getInsightsBySite(siteId, limit)
    : await getRecentInsights(limit);

  res.json({insights: items});
}

async function handleGetSWOT(
  siteId: string,
  res: import('express').Response,
): Promise<void> {
  const swot = await getSWOTAnalysis(siteId);
  if (!swot) {
    res.status(404).json({error: 'No SWOT analysis found. POST to generate.'});
    return;
  }
  res.json(swot);
}

async function handleGenerateSWOT(
  siteId: string,
  req: import('express').Request,
  res: import('express').Response,
): Promise<void> {
  const {startDate, endDate} = req.body ?? {};
  if (!startDate || !endDate) {
    res.status(400).json({error: 'startDate, endDate required'});
    return;
  }

  const data = await getAnalyticsRange(siteId, startDate, endDate);
  const swot = await generateSWOT(siteId, data);
  await writeSWOTAnalysis(siteId, swot);

  res.json(swot);
}

async function handleCompare(
  req: import('express').Request,
  res: import('express').Response,
): Promise<void> {
  const {siteIds, startDate, endDate} = req.body ?? {};
  if (!Array.isArray(siteIds) || siteIds.length < 2 || !startDate || !endDate) {
    res.status(400).json({error: 'siteIds (array, min 2), startDate, endDate required'});
    return;
  }

  const sitesData: Record<string, import('../types/analytics').AnalyticsSnapshot[]> = {};
  for (const id of siteIds) {
    sitesData[id] = await getAnalyticsRange(id, startDate, endDate);
  }

  const comparison = await compareSites(sitesData);
  res.json(comparison);
}
