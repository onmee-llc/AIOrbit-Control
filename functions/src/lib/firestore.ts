/**
 * Firestore helper — typed read/write operations for AIOrbit collections.
 */

import * as admin from 'firebase-admin';
import {AnalyticsSnapshot, PinterestSnapshot} from '../types/analytics';
import {SiteConfig} from '../types/site';
import {AgentPlan, ExecutionLogEntry} from '../types/agent-plan';
import {Insight, SWOTAnalysis} from '../types/insight';
import {Goal} from '../types/goal';
import {Alert, Report, AlertRule} from '../types/alert';

const db = admin.firestore();

// ---------------------------------------------------------------------------
// Sites
// ---------------------------------------------------------------------------

export async function getSiteConfig(siteId: string): Promise<SiteConfig | null> {
  const doc = await db.collection('sites').doc(siteId).get();
  return doc.exists ? (doc.data() as SiteConfig) : null;
}

export async function getAllSites(): Promise<SiteConfig[]> {
  const snap = await db.collection('sites').where('active', '==', true).get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as SiteConfig));
}

// ---------------------------------------------------------------------------
// Analytics Snapshots (GA4)
// ---------------------------------------------------------------------------

export async function writeAnalyticsSnapshot(
  data: AnalyticsSnapshot,
): Promise<void> {
  const ref = db
    .collection('sites')
    .doc(data.siteId)
    .collection('analytics')
    .doc(data.date);
  await ref.set(data, {merge: true});
}

export async function getAnalyticsRange(
  siteId: string,
  startDate: string,
  endDate: string,
): Promise<AnalyticsSnapshot[]> {
  const snap = await db
    .collection('sites')
    .doc(siteId)
    .collection('analytics')
    .where('date', '>=', startDate)
    .where('date', '<=', endDate)
    .orderBy('date', 'asc')
    .get();
  return snap.docs.map((d) => d.data() as AnalyticsSnapshot);
}

// ---------------------------------------------------------------------------
// Pinterest Snapshots
// ---------------------------------------------------------------------------

export async function writePinterestSnapshot(
  data: PinterestSnapshot,
): Promise<void> {
  const ref = db
    .collection('sites')
    .doc(data.siteId)
    .collection('pinterest')
    .doc(data.date);
  await ref.set(data, {merge: true});
}

export async function getPinterestRange(
  siteId: string,
  startDate: string,
  endDate: string,
): Promise<PinterestSnapshot[]> {
  const snap = await db
    .collection('sites')
    .doc(siteId)
    .collection('pinterest')
    .where('date', '>=', startDate)
    .where('date', '<=', endDate)
    .orderBy('date', 'asc')
    .get();
  return snap.docs.map((d) => d.data() as PinterestSnapshot);
}

// ---------------------------------------------------------------------------
// Utility: compute period-over-period change
// ---------------------------------------------------------------------------

export function computeChange(
  current: number,
  previous: number,
): number {
  if (previous === 0) return current > 0 ? 1 : 0;
  return (current - previous) / previous;
}

// ---------------------------------------------------------------------------
// Agent Plans
// ---------------------------------------------------------------------------

export async function getAgentPlan(planId: string): Promise<AgentPlan | null> {
  const doc = await db.collection('agent-plans').doc(planId).get();
  return doc.exists ? ({id: doc.id, ...doc.data()} as AgentPlan) : null;
}

export async function getAgentPlansBySite(siteId: string): Promise<AgentPlan[]> {
  const snap = await db
    .collection('agent-plans')
    .where('siteId', '==', siteId)
    .orderBy('updatedAt', 'desc')
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as AgentPlan));
}

export async function getAllAgentPlans(): Promise<AgentPlan[]> {
  const snap = await db
    .collection('agent-plans')
    .orderBy('updatedAt', 'desc')
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as AgentPlan));
}

export async function createAgentPlan(
  data: Omit<AgentPlan, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const now = admin.firestore.Timestamp.now();
  const ref = await db.collection('agent-plans').add({
    ...data,
    createdAt: now,
    updatedAt: now,
  });
  return ref.id;
}

export async function updateAgentPlan(
  planId: string,
  data: Partial<AgentPlan>,
): Promise<void> {
  await db
    .collection('agent-plans')
    .doc(planId)
    .update({...data, updatedAt: admin.firestore.Timestamp.now()});
}

// ---------------------------------------------------------------------------
// Execution Logs
// ---------------------------------------------------------------------------

export async function getExecutionLogs(
  planId: string,
  limit = 20,
): Promise<ExecutionLogEntry[]> {
  const snap = await db
    .collection('execution-logs')
    .where('planId', '==', planId)
    .orderBy('startedAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as ExecutionLogEntry));
}

export async function getRecentExecutionLogs(
  limit = 50,
): Promise<ExecutionLogEntry[]> {
  const snap = await db
    .collection('execution-logs')
    .orderBy('startedAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as ExecutionLogEntry));
}

export async function writeExecutionLog(
  data: Omit<ExecutionLogEntry, 'id'>,
): Promise<string> {
  const ref = await db.collection('execution-logs').add(data);
  return ref.id;
}

// ---------------------------------------------------------------------------
// Insights (AI-generated)
// ---------------------------------------------------------------------------

export async function writeInsight(data: Omit<Insight, 'id'>): Promise<string> {
  const ref = await db.collection('insights').add(data);
  return ref.id;
}

export async function getInsightsBySite(
  siteId: string,
  limit = 20,
): Promise<Insight[]> {
  const snap = await db
    .collection('insights')
    .where('siteId', '==', siteId)
    .orderBy('generatedAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as Insight));
}

export async function getRecentInsights(limit = 30): Promise<Insight[]> {
  const snap = await db
    .collection('insights')
    .orderBy('generatedAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as Insight));
}

export async function writeSWOTAnalysis(
  siteId: string,
  data: SWOTAnalysis,
): Promise<void> {
  await db.collection('swot-analyses').doc(siteId).set(data, {merge: true});
}

export async function getSWOTAnalysis(
  siteId: string,
): Promise<SWOTAnalysis | null> {
  const doc = await db.collection('swot-analyses').doc(siteId).get();
  return doc.exists ? (doc.data() as SWOTAnalysis) : null;
}

// ---------------------------------------------------------------------------
// Goals (KPI target tracking)
// ---------------------------------------------------------------------------

export async function getGoalsBySite(siteId: string): Promise<Goal[]> {
  const snap = await db
    .collection('goals')
    .where('siteId', '==', siteId)
    .orderBy('metric')
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as Goal));
}

export async function getAllGoals(): Promise<Goal[]> {
  const snap = await db.collection('goals').orderBy('siteId').get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as Goal));
}

export async function createGoal(data: Omit<Goal, 'id'>): Promise<string> {
  const ref = await db.collection('goals').add(data);
  return ref.id;
}

export async function updateGoal(
  goalId: string,
  data: Partial<Goal>,
): Promise<void> {
  await db
    .collection('goals')
    .doc(goalId)
    .update({...data, updatedAt: admin.firestore.Timestamp.now()});
}

// ---------------------------------------------------------------------------
// Alerts
// ---------------------------------------------------------------------------

export async function createAlert(data: Omit<Alert, 'id'>): Promise<string> {
  const ref = await db.collection('alerts').add(data);
  return ref.id;
}

export async function getAlertsBySite(
  siteId: string,
  limit = 30,
): Promise<Alert[]> {
  const snap = await db
    .collection('alerts')
    .where('siteId', '==', siteId)
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as Alert));
}

export async function getActiveAlerts(limit = 50): Promise<Alert[]> {
  const snap = await db
    .collection('alerts')
    .where('status', '==', 'active')
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as Alert));
}

export async function getAllAlerts(limit = 50): Promise<Alert[]> {
  const snap = await db
    .collection('alerts')
    .orderBy('createdAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as Alert));
}

export async function updateAlert(
  alertId: string,
  data: Partial<Alert>,
): Promise<void> {
  await db.collection('alerts').doc(alertId).update(data);
}

// Alert Rules

export async function getAlertRules(siteId?: string): Promise<AlertRule[]> {
  let query: FirebaseFirestore.Query = db.collection('alert-rules');
  if (siteId) query = query.where('siteId', '==', siteId);
  const snap = await query.get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as AlertRule));
}

export async function createAlertRule(
  data: Omit<AlertRule, 'id'>,
): Promise<string> {
  const ref = await db.collection('alert-rules').add(data);
  return ref.id;
}

export async function updateAlertRule(
  ruleId: string,
  data: Partial<AlertRule>,
): Promise<void> {
  await db.collection('alert-rules').doc(ruleId).update(data);
}

export async function deleteAlertRule(ruleId: string): Promise<void> {
  await db.collection('alert-rules').doc(ruleId).delete();
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

export async function createReport(
  data: Omit<Report, 'id'>,
): Promise<string> {
  const ref = await db.collection('reports').add(data);
  return ref.id;
}

export async function getReportsBySite(
  siteId: string,
  limit = 20,
): Promise<Report[]> {
  const snap = await db
    .collection('reports')
    .where('siteId', '==', siteId)
    .orderBy('generatedAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as Report));
}

export async function getRecentReports(limit = 20): Promise<Report[]> {
  const snap = await db
    .collection('reports')
    .orderBy('generatedAt', 'desc')
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({id: d.id, ...d.data()} as Report));
}

export async function getReport(reportId: string): Promise<Report | null> {
  const doc = await db.collection('reports').doc(reportId).get();
  return doc.exists ? ({id: doc.id, ...doc.data()} as Report) : null;
}

export async function updateReport(
  reportId: string,
  data: Partial<Report>,
): Promise<void> {
  await db.collection('reports').doc(reportId).update(data);
}
