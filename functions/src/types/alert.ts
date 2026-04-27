/** Firestore types for alerts and reports. */

export type AlertLevel = 'info' | 'warning' | 'critical';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';
export type AlertTrigger = 'threshold' | 'anomaly' | 'schedule' | 'manual';

export interface Alert {
  id?: string;
  siteId: string;
  level: AlertLevel;
  status: AlertStatus;
  trigger: AlertTrigger;
  title: string;
  message: string;
  metric?: string;
  thresholdValue?: number;
  actualValue?: number;
  createdAt: FirebaseFirestore.Timestamp;
  acknowledgedAt?: FirebaseFirestore.Timestamp;
  resolvedAt?: FirebaseFirestore.Timestamp;
}

export type ReportPeriod = 'weekly' | 'monthly';
export type ReportStatus = 'generating' | 'ready' | 'failed';

export interface Report {
  id?: string;
  siteId: string;
  period: ReportPeriod;
  periodStart: string; // YYYY-MM-DD
  periodEnd: string;
  status: ReportStatus;
  title: string;
  summary: string;
  sections: ReportSection[];
  generatedAt: FirebaseFirestore.Timestamp;
}

export interface ReportSection {
  heading: string;
  content: string;
  metrics?: Record<string, number>;
}

/** Alert rule configuration. */
export interface AlertRule {
  id?: string;
  siteId: string;
  metric: string;
  operator: 'gt' | 'lt' | 'gte' | 'lte';
  threshold: number;
  level: AlertLevel;
  enabled: boolean;
  createdAt: FirebaseFirestore.Timestamp;
}
