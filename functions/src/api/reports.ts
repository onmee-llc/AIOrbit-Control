/**
 * Reports API endpoint.
 *
 * GET    /api/reports?siteId=x   — List reports
 * GET    /api/reports/:id        — Single report
 * POST   /api/reports/generate   — Generate a new report via LLM
 */

import {onRequest} from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';
import {
  createReport,
  getReportsBySite,
  getRecentReports,
  getReport,
  updateReport,
  getAnalyticsRange,
  getPinterestRange,
} from '../lib/firestore';
import {analyzePerformance} from '../lib/llm-analyzer';
import type {ReportSection} from '../types/alert';

export const reports = onRequest({cors: true}, async (req, res) => {
  const path = req.path.replace(/^\/+|\/+$/g, '');
  const segments = path.split('/');

  try {
    // POST /generate — trigger report generation
    if (req.method === 'POST' && segments[0] === 'generate') {
      return await handleGenerate(req, res);
    }

    // GET /:id — single report
    if (req.method === 'GET' && segments[0] && segments[0] !== 'generate') {
      const report = await getReport(segments[0]);
      if (!report) {
        res.status(404).json({error: 'Report not found'});
        return;
      }
      res.json(report);
      return;
    }

    // GET / — list reports
    if (req.method === 'GET') {
      const siteId = req.query.siteId as string | undefined;
      const limit = Math.min(50, Number(req.query.limit) || 20);
      const items = siteId
        ? await getReportsBySite(siteId, limit)
        : await getRecentReports(limit);
      res.json({reports: items});
      return;
    }

    res.status(405).json({error: 'Method not allowed'});
  } catch (err) {
    console.error('[Reports API]', err);
    res.status(500).json({error: 'Internal server error'});
  }
});

async function handleGenerate(
  req: import('express').Request,
  res: import('express').Response,
): Promise<void> {
  const {siteId, period, startDate, endDate} = req.body ?? {};
  if (!siteId || !startDate || !endDate) {
    res.status(400).json({error: 'siteId, startDate, endDate required'});
    return;
  }

  const now = admin.firestore.Timestamp.now();
  const reportId = await createReport({
    siteId,
    period: period || 'monthly',
    periodStart: startDate,
    periodEnd: endDate,
    status: 'generating',
    title: `${(period || 'monthly').charAt(0).toUpperCase() + (period || 'monthly').slice(1)} Report — ${siteId}`,
    summary: '',
    sections: [],
    generatedAt: now,
  });

  // Build report asynchronously
  try {
    const [analytics, pinterest] = await Promise.all([
      getAnalyticsRange(siteId, startDate, endDate),
      getPinterestRange(siteId, startDate, endDate),
    ]);

    // Generate insights via LLM
    const llmInsights = await analyzePerformance(siteId, analytics);

    // Build sections
    const sections: ReportSection[] = [];

    // Traffic overview
    if (analytics.length) {
      const totalSessions = analytics.reduce((a, s) => a + s.sessions, 0);
      const totalPageviews = analytics.reduce((a, s) => a + s.pageviews, 0);
      const totalRevenue = analytics.reduce((a, s) => a + s.revenue, 0);
      const totalConversions = analytics.reduce((a, s) => a + s.conversions, 0);
      const avgBounce = analytics.reduce((a, s) => a + s.bounceRate, 0) / analytics.length;

      sections.push({
        heading: 'Traffic Overview',
        content: `Over ${analytics.length} days: ${totalSessions.toLocaleString()} sessions, ${totalPageviews.toLocaleString()} pageviews, $${totalRevenue.toFixed(2)} revenue, ${totalConversions} conversions, ${(avgBounce * 100).toFixed(1)}% avg bounce rate.`,
        metrics: {sessions: totalSessions, pageviews: totalPageviews, revenue: totalRevenue, conversions: totalConversions, bounceRate: avgBounce},
      });
    }

    // Pinterest overview
    if (pinterest.length) {
      const totalImpressions = pinterest.reduce((a, s) => a + s.impressions, 0);
      const totalSaves = pinterest.reduce((a, s) => a + s.saves, 0);
      const totalClicks = pinterest.reduce((a, s) => a + s.clicks, 0);

      sections.push({
        heading: 'Pinterest Performance',
        content: `Pinterest over ${pinterest.length} days: ${totalImpressions.toLocaleString()} impressions, ${totalSaves.toLocaleString()} saves, ${totalClicks.toLocaleString()} clicks.`,
        metrics: {impressions: totalImpressions, saves: totalSaves, clicks: totalClicks},
      });
    }

    // AI insights summary
    if (llmInsights.length) {
      sections.push({
        heading: 'AI Analysis',
        content: llmInsights.map((i) => `• ${i.title}: ${i.summary}`).join('\n'),
      });
    }

    const summary = sections.map((s) => s.heading).join(', ');
    await updateReport(reportId, {
      status: 'ready',
      summary: `Report covers: ${summary}`,
      sections,
    });

    const report = await getReport(reportId);
    res.status(201).json(report);
  } catch (err) {
    console.error('[Reports API] Generation failed:', err);
    await updateReport(reportId, {status: 'failed', summary: 'Report generation failed'});
    res.status(500).json({error: 'Report generation failed', reportId});
  }
}
