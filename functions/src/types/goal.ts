/** Firestore types for Goal / KPI target tracking. */

export type GoalStatus = 'on_track' | 'at_risk' | 'behind' | 'exceeded';
export type GoalPeriod = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export interface Goal {
  id?: string;
  siteId: string;
  metric: string; // sessions, revenue, engagement, conversion, roas
  label: string;
  target: number;
  current: number;
  baseline: number; // value at start of period
  period: GoalPeriod;
  periodStart: string; // YYYY-MM-DD
  periodEnd: string;
  status: GoalStatus;
  progress: number; // 0–1 fraction
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}
