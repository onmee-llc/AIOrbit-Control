/**
 * Master Orchestrator — Gemini-powered cross-agent intelligence.
 *
 * Analyzes all sub-agent statuses together and produces:
 * - Anomaly detection (stale agents, failing pipelines, metric drops)
 * - Cross-platform recommendations
 * - Auto-generated directives for sub-agents
 */

import {defineString} from 'firebase-functions/params';
import {GoogleGenerativeAI} from '@google/generative-ai';
import {
  AgentStatus,
  MasterAnalysis,
  MasterAnomaly,
  MasterRecommendation,
  Directive,
  DirectiveType,
} from '../types/master-agent';
import * as admin from 'firebase-admin';

const geminiApiKey = defineString('GEMINI_API_KEY', {
  description: 'Google Gemini API key for Master Agent analysis',
});

function getModel() {
  const genAI = new GoogleGenerativeAI(geminiApiKey.value());
  return genAI.getGenerativeModel({model: 'gemini-1.5-flash'});
}

// ---------------------------------------------------------------------------
// Rule-based anomaly detection (fast, no LLM needed)
// ---------------------------------------------------------------------------

const STALE_THRESHOLD_HOURS = 48;

export function detectAnomalies(agents: Record<string, AgentStatus>): MasterAnomaly[] {
  const anomalies: MasterAnomaly[] = [];
  const now = Date.now();

  for (const [agentId, status] of Object.entries(agents)) {
    // 1. Stale agent — hasn't run in 48+ hours
    const lastRun = new Date(status.lastRunAt).getTime();
    const hoursAgo = (now - lastRun) / (1000 * 60 * 60);
    if (hoursAgo > STALE_THRESHOLD_HOURS) {
      anomalies.push({
        agentId,
        type: 'stale',
        severity: hoursAgo > 96 ? 'critical' : 'warning',
        message: `Agent has not run in ${Math.round(hoursAgo)} hours (last: ${status.lastRunAt})`,
      });
    }

    // 2. Failed last run
    if (status.lastRunStatus === 'failed') {
      anomalies.push({
        agentId,
        type: 'failing',
        severity: 'critical',
        message: `Last run failed at ${status.lastRunAt}`,
      });
    }

    // 3. Pipeline stuck — pending drafts with no scheduled run
    if (status.pipeline.pendingDrafts > 5 && status.pipeline.failedActions > 0) {
      anomalies.push({
        agentId,
        type: 'pipeline_stuck',
        severity: 'warning',
        message: `${status.pipeline.pendingDrafts} pending drafts with ${status.pipeline.failedActions} failed actions`,
        value: status.pipeline.failedActions,
      });
    }

    // 4. Sub-agent self-reported alerts
    for (const alert of (status.alerts || [])) {
      if (alert.level === 'critical') {
        anomalies.push({
          agentId,
          type: 'metric_drop',
          severity: 'critical',
          message: alert.message,
          metric: alert.metric,
        });
      }
    }

    // 5. Analytics trend down
    if (status.analytics.trend === 'down') {
      anomalies.push({
        agentId,
        type: 'underperforming',
        severity: 'warning',
        message: `Analytics trend is DOWN — sessions7d: ${status.analytics.sessions7d}, revenue7d: $${status.analytics.revenue7d}`,
        metric: 'trend',
      });
    }
  }

  return anomalies;
}

// ---------------------------------------------------------------------------
// LLM-powered cross-agent analysis
// ---------------------------------------------------------------------------

export async function analyzeAgents(
  agents: Record<string, AgentStatus>,
  anomalies: MasterAnomaly[],
): Promise<MasterAnalysis> {
  const model = getModel();
  const now = admin.firestore.Timestamp.now();

  const agentSummaries = Object.entries(agents).map(([id, s]) => {
    return [
      `## Agent: ${id} (${s.domain})`,
      `Health: ${s.health} | Last run: ${s.lastRunAt} (${s.lastRunStatus})`,
      `Content: ${s.metrics.contentPublished.last7d} articles/7d, ${s.metrics.contentPublished.last30d} articles/30d`,
      `Pinterest: ${s.metrics.pinsPosted.last7d} pins/7d, ${s.metrics.pinsPosted.last30d} pins/30d`,
      `Keywords: ${s.metrics.keywordsTracked} tracked, A/B tests: ${s.metrics.activeABTests}`,
      `Pipeline: ${s.pipeline.pendingDrafts} drafts pending, ${s.pipeline.scheduledPins} pins scheduled, ${s.pipeline.failedActions} failed`,
      `Analytics: sessions=${s.analytics.sessions7d}, revenue=$${s.analytics.revenue7d}, conversion=${s.analytics.conversionRate}%, trend=${s.analytics.trend}`,
      `Top content: ${s.analytics.topContent}`,
      `Alerts: ${s.alerts.length ? s.alerts.map((a) => `[${a.level}] ${a.message}`).join('; ') : 'none'}`,
    ].join('\n');
  }).join('\n\n');

  const anomalySummary = anomalies.length
    ? anomalies.map((a) => `[${a.severity}] ${a.agentId}: ${a.type} — ${a.message}`).join('\n')
    : 'No anomalies detected.';

  const prompt = `You are a Master AI Marketing Orchestrator managing a portfolio of autonomous marketing agents.
Each agent runs independently on its own e-commerce platform (Shopify stores). Your job is to:
1. Analyze how each agent is performing
2. Identify cross-platform patterns and opportunities
3. Recommend specific actions
4. Generate directives that sub-agents should execute

AGENT STATUSES:
${agentSummaries}

DETECTED ANOMALIES:
${anomalySummary}

Respond with a JSON object:
{
  "summary": "2-3 sentence executive summary of the portfolio state",
  "recommendations": [
    {
      "agentId": "which agent",
      "action": "what to do (specific, actionable)",
      "reason": "why (data-driven)",
      "priority": "low|medium|high",
      "autoExecute": false
    }
  ],
  "directives": [
    {
      "agentId": "target agent",
      "type": "adjust_strategy|pause_pipeline|resume_pipeline|increase_frequency|decrease_frequency|focus_keyword|drop_keyword|investigate|custom",
      "priority": "low|medium|high|critical",
      "instruction": "human-readable instruction for the sub-agent",
      "params": {}
    }
  ]
}

Rules:
- Max 5 recommendations, max 3 directives
- Only generate directives for actionable issues (don't micromanage healthy agents)
- If all agents are healthy and performing well, say so — don't fabricate issues
- Be specific: use actual numbers from the data
- Directives should be things the sub-agent can autonomously execute

Return ONLY the JSON, no markdown fences.`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const clean = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(clean) as {
      summary: string;
      recommendations: Array<{agentId: string; action: string; reason: string; priority: string; autoExecute: boolean}>;
      directives: Array<{agentId: string; type: string; priority: string; instruction: string; params: Record<string, unknown>}>;
    };

    const validTypes: DirectiveType[] = [
      'adjust_strategy', 'pause_pipeline', 'resume_pipeline',
      'increase_frequency', 'decrease_frequency', 'focus_keyword',
      'drop_keyword', 'investigate', 'custom',
    ];

    const directives: Directive[] = (parsed.directives || []).slice(0, 3).map((d, i) => ({
      id: `dir-${Date.now()}-${i}`,
      from: 'master-agent' as const,
      issuedAt: new Date().toISOString(),
      priority: (['low', 'medium', 'high', 'critical'].includes(d.priority) ? d.priority : 'medium') as Directive['priority'],
      type: (validTypes.includes(d.type as DirectiveType) ? d.type : 'custom') as DirectiveType,
      instruction: String(d.instruction || ''),
      params: d.params || {},
      status: 'pending' as const,
    }));

    const recommendations: MasterRecommendation[] = (parsed.recommendations || []).slice(0, 5).map((r) => ({
      agentId: String(r.agentId || ''),
      action: String(r.action || ''),
      reason: String(r.reason || ''),
      priority: (['low', 'medium', 'high'].includes(r.priority) ? r.priority : 'medium') as MasterRecommendation['priority'],
      autoExecute: Boolean(r.autoExecute),
    }));

    return {
      summary: String(parsed.summary || ''),
      anomalies,
      recommendations,
      directives,
      generatedAt: now,
    };
  } catch (err) {
    console.error('[Master Orchestrator] LLM analysis failed:', err);
    return {
      summary: 'Analysis failed — using rule-based anomalies only.',
      anomalies,
      recommendations: [],
      directives: [],
      generatedAt: now,
    };
  }
}
