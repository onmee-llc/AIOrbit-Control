/**
 * LLM Analyzer — Google Gemini integration for AI insights.
 *
 * Analyzes site performance data and generates:
 * - Performance insights (trends, anomalies, opportunities)
 * - SWOT analysis per site
 * - Cross-site comparison summaries
 */

import {defineString} from 'firebase-functions/params';
import {GoogleGenerativeAI} from '@google/generative-ai';
import {Insight, InsightType, InsightSeverity, SWOTAnalysis, SWOTItem, CrossSiteComparison} from '../types/insight';
import {AnalyticsSnapshot} from '../types/analytics';
import * as admin from 'firebase-admin';

const geminiApiKey = defineString('GEMINI_API_KEY', {
  description: 'Google Gemini API key for AI analysis',
});

function getModel() {
  const genAI = new GoogleGenerativeAI(geminiApiKey.value());
  return genAI.getGenerativeModel({model: 'gemini-1.5-flash'});
}

// ---------------------------------------------------------------------------
// Performance Insights
// ---------------------------------------------------------------------------

export async function analyzePerformance(
  siteId: string,
  data: AnalyticsSnapshot[],
): Promise<Omit<Insight, 'id'>[]> {
  if (!data.length) return [];

  const model = getModel();
  const prompt = buildPerformancePrompt(siteId, data);

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  return parseInsightsResponse(siteId, text);
}

function buildPerformancePrompt(
  siteId: string,
  data: AnalyticsSnapshot[],
): string {
  const summary = data.map((d) => [
    d.date,
    `sessions=${d.sessions}`,
    `users=${d.users}`,
    `pageviews=${d.pageviews}`,
    `bounce=${(d.bounceRate * 100).toFixed(1)}%`,
    `revenue=$${d.revenue.toFixed(2)}`,
    `conversions=${d.conversions}`,
  ].join(' | ')).join('\n');

  return `You are an expert digital marketing analyst. Analyze the following daily metrics for site "${siteId}" and return insights.

DATA:
${summary}

Return a JSON array of insights. Each insight must have:
- "type": one of "performance", "trend", "anomaly", "opportunity"
- "severity": one of "info", "warning", "critical"
- "title": short title (max 80 chars)
- "summary": one-sentence summary
- "details": 2-3 sentence detailed explanation
- "score": confidence score 0-100
- "metric": the primary metric this relates to (sessions, revenue, conversions, bounceRate, pageviews)
- "actionItems": array of 1-3 actionable recommendations

Return ONLY the JSON array, no markdown fences or extra text. Limit to 5 most important insights.`;
}

function parseInsightsResponse(
  siteId: string,
  text: string,
): Omit<Insight, 'id'>[] {
  const now = admin.firestore.Timestamp.now();
  try {
    // Strip markdown code fences if present
    const clean = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    const items = JSON.parse(clean) as Array<{
      type: string;
      severity: string;
      title: string;
      summary: string;
      details: string;
      score: number;
      metric: string;
      actionItems: string[];
    }>;

    return items.map((item) => ({
      siteId,
      type: validateEnum(item.type, ['performance', 'trend', 'anomaly', 'opportunity'], 'performance') as InsightType,
      severity: validateEnum(item.severity, ['info', 'warning', 'critical'], 'info') as InsightSeverity,
      title: String(item.title ?? '').slice(0, 80),
      summary: String(item.summary ?? ''),
      details: String(item.details ?? ''),
      score: Math.min(100, Math.max(0, Number(item.score) || 50)),
      metric: String(item.metric ?? ''),
      actionItems: Array.isArray(item.actionItems) ? item.actionItems.map(String).slice(0, 3) : [],
      generatedAt: now,
    }));
  } catch {
    console.error('[LLM Analyzer] Failed to parse insights response');
    return [];
  }
}

// ---------------------------------------------------------------------------
// SWOT Analysis
// ---------------------------------------------------------------------------

export async function generateSWOT(
  siteId: string,
  data: AnalyticsSnapshot[],
): Promise<SWOTAnalysis> {
  const model = getModel();

  const recent = data.slice(0, 30);
  const summary = recent.map((d) =>
    `${d.date}: sessions=${d.sessions} revenue=$${d.revenue.toFixed(2)} bounce=${(d.bounceRate * 100).toFixed(1)}% conversions=${d.conversions}`
  ).join('\n');

  const prompt = `You are a senior digital strategist. Perform a SWOT analysis for site "${siteId}" based on the following 30-day performance data.

DATA:
${summary}

Return a JSON object with exactly these keys: "strengths", "weaknesses", "opportunities", "threats".
Each value is an array of objects with: "title" (short), "description" (1-2 sentences), "impact" ("high"/"medium"/"low").
Limit each category to 3-4 items. Return ONLY the JSON, no markdown fences.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const now = admin.firestore.Timestamp.now();

  try {
    const clean = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(clean) as Record<string, Array<{title: string; description: string; impact: string}>>;

    const mapItems = (items: Array<{title: string; description: string; impact: string}>): SWOTItem[] =>
      (items || []).slice(0, 4).map((i) => ({
        title: String(i.title),
        description: String(i.description),
        impact: validateEnum(i.impact, ['high', 'medium', 'low'], 'medium') as SWOTItem['impact'],
      }));

    return {
      siteId,
      strengths: mapItems(parsed.strengths),
      weaknesses: mapItems(parsed.weaknesses),
      opportunities: mapItems(parsed.opportunities),
      threats: mapItems(parsed.threats),
      generatedAt: now,
    };
  } catch {
    console.error('[LLM Analyzer] Failed to parse SWOT response');
    return {siteId, strengths: [], weaknesses: [], opportunities: [], threats: [], generatedAt: now};
  }
}

// ---------------------------------------------------------------------------
// Cross-Site Comparison
// ---------------------------------------------------------------------------

export async function compareSites(
  sitesData: Record<string, AnalyticsSnapshot[]>,
): Promise<CrossSiteComparison> {
  const model = getModel();
  const siteIds = Object.keys(sitesData);
  const now = admin.firestore.Timestamp.now();

  const summaryLines = siteIds.map((id) => {
    const snaps = sitesData[id];
    if (!snaps.length) return `${id}: no data`;
    const total = snaps.reduce((acc, s) => ({
      sessions: acc.sessions + s.sessions,
      revenue: acc.revenue + s.revenue,
      pageviews: acc.pageviews + s.pageviews,
      conversions: acc.conversions + s.conversions,
    }), {sessions: 0, revenue: 0, pageviews: 0, conversions: 0});
    const avgBounce = snaps.reduce((a, s) => a + s.bounceRate, 0) / snaps.length;
    return `${id}: sessions=${total.sessions} revenue=$${total.revenue.toFixed(2)} pageviews=${total.pageviews} conversions=${total.conversions} avgBounce=${(avgBounce * 100).toFixed(1)}%`;
  }).join('\n');

  const prompt = `You are a portfolio analytics expert. Compare these sites and identify which performs best on each metric.

SITE SUMMARIES (last 30 days):
${summaryLines}

Return a JSON object with:
- "metrics": array of objects, each with "metric" (string), "values" (object of siteId→number), "bestPerformer" (siteId), "insight" (one sentence)
- "summary": 2-3 sentence overall portfolio summary
Include metrics: sessions, revenue, pageviews, conversions, bounceRate.
Return ONLY the JSON, no markdown fences.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  try {
    const clean = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(clean);
    return {
      sites: siteIds,
      metrics: Array.isArray(parsed.metrics) ? parsed.metrics : [],
      summary: String(parsed.summary ?? ''),
      generatedAt: now,
    };
  } catch {
    console.error('[LLM Analyzer] Failed to parse comparison response');
    return {sites: siteIds, metrics: [], summary: '', generatedAt: now};
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function validateEnum<T extends string>(
  value: string,
  allowed: T[],
  fallback: T,
): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}
