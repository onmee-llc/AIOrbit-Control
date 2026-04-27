/**
 * Master Agent types — protocol for cross-repo agent orchestration.
 *
 * Defines the standard `agent-status.json` schema that every sub-repo
 * agent must export, plus directive/command types the Master uses to
 * coordinate sub-agents.
 */

import {Timestamp} from 'firebase-admin/firestore';

// ---------------------------------------------------------------------------
// Agent Status — standard file each sub-repo publishes
// ---------------------------------------------------------------------------

export interface AgentStatus {
  version: '1.0';
  agentId: string;
  platform: 'shopify' | 'wordpress' | 'eleventy' | 'custom';
  domain: string;
  repo: string; // owner/repo format

  lastRunAt: string; // ISO 8601
  lastRunStatus: 'success' | 'partial' | 'failed' | 'stale';
  health: 'healthy' | 'warning' | 'critical';

  metrics: AgentMetrics;
  pipeline: AgentPipeline;
  analytics: AgentAnalytics;
  alerts: AgentAlert[];
  directives: Directive[];
}

export interface AgentMetrics {
  contentPublished: {last7d: number; last30d: number};
  pinsPosted: {last7d: number; last30d: number};
  keywordsTracked: number;
  activeABTests: number;
}

export interface AgentPipeline {
  pendingDrafts: number;
  scheduledPins: number;
  failedActions: number;
  nextScheduledRun: string; // ISO 8601
}

export interface AgentAnalytics {
  source: 'ga4' | 'plausible' | 'manual';
  sessions7d: number;
  revenue7d: number;
  conversionRate: number;
  topContent: string;
  trend: 'up' | 'stable' | 'down';
}

export interface AgentAlert {
  level: 'info' | 'warning' | 'critical';
  message: string;
  metric: string;
  since: string; // YYYY-MM-DD
}

// ---------------------------------------------------------------------------
// Directives — commands Master Agent sends to sub-agents
// ---------------------------------------------------------------------------

export type DirectiveType =
  | 'adjust_strategy'
  | 'pause_pipeline'
  | 'resume_pipeline'
  | 'increase_frequency'
  | 'decrease_frequency'
  | 'focus_keyword'
  | 'drop_keyword'
  | 'investigate'
  | 'custom';

export type DirectiveStatus =
  | 'pending'
  | 'acknowledged'
  | 'executed'
  | 'rejected';

export interface Directive {
  id: string;
  from: 'master-agent';
  issuedAt: string; // ISO 8601
  priority: 'low' | 'medium' | 'high' | 'critical';
  type: DirectiveType;
  instruction: string;
  params: Record<string, unknown>;
  status: DirectiveStatus;
  executedAt?: string;
  result?: string;
}

// ---------------------------------------------------------------------------
// Master Agent internal state — stored in Firestore
// ---------------------------------------------------------------------------

export interface MasterAgentSnapshot {
  collectedAt: Timestamp;
  agents: Record<string, AgentStatus>;
  crossAnalysis?: MasterAnalysis;
}

export interface MasterAnalysis {
  summary: string;
  anomalies: MasterAnomaly[];
  recommendations: MasterRecommendation[];
  directives: Directive[];
  generatedAt: Timestamp;
}

export interface MasterAnomaly {
  agentId: string;
  type: 'stale' | 'failing' | 'underperforming' | 'metric_drop' | 'pipeline_stuck';
  severity: 'warning' | 'critical';
  message: string;
  metric?: string;
  value?: number;
  threshold?: number;
}

export interface MasterRecommendation {
  agentId: string;
  action: string;
  reason: string;
  priority: 'low' | 'medium' | 'high';
  autoExecute: boolean;
}
