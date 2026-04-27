/** Agent plan stored in Firestore. */
export interface AgentPlan {
  id: string;
  siteId: string;
  version: number;
  status: AgentPlanStatus;
  name: string;
  description: string;
  keywords: string[];
  targetMetrics: TargetMetric[];
  schedule: AgentSchedule;
  changelog: ChangelogEntry[];
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}

export type AgentPlanStatus = 'active' | 'paused' | 'draft' | 'archived';

export interface TargetMetric {
  metric: string;
  target: number;
  current: number;
}

export interface AgentSchedule {
  frequency: 'daily' | 'weekly' | 'monthly';
  nextRun: string; // ISO 8601
  lastRun: string | null;
}

export interface ChangelogEntry {
  version: number;
  date: string;
  author: string;
  summary: string;
  changes: string[];
}

/** Execution log entry. */
export interface ExecutionLogEntry {
  id: string;
  planId: string;
  siteId: string;
  status: 'running' | 'success' | 'failed' | 'cancelled';
  startedAt: string;
  completedAt: string | null;
  durationMs: number | null;
  actions: ExecutionAction[];
  error: string | null;
}

export interface ExecutionAction {
  step: number;
  action: string;
  status: 'pending' | 'running' | 'done' | 'failed';
  detail: string;
  timestamp: string;
}
