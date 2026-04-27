/** Unified analytics snapshot stored in Firestore. */
export interface AnalyticsSnapshot {
  siteId: string;
  date: string; // YYYY-MM-DD
  sessions: number;
  users: number;
  pageviews: number;
  bounceRate: number;
  avgSessionDuration: number; // seconds
  revenue: number;
  conversions: number;
  source: 'ga4' | 'manual';
  fetchedAt: FirebaseFirestore.Timestamp;
}

/** Pinterest analytics snapshot. */
export interface PinterestSnapshot {
  siteId: string;
  date: string;
  impressions: number;
  saves: number;
  clicks: number;
  closeups: number;
  engagement: number; // saves + clicks + closeups
  topPins: PinMetric[];
  fetchedAt: FirebaseFirestore.Timestamp;
}

export interface PinMetric {
  pinId: string;
  title: string;
  impressions: number;
  saves: number;
  clicks: number;
}

/** KPI aggregate returned by the API. */
export interface KpiAggregate {
  traffic: MetricWithChange;
  revenue: MetricWithChange;
  engagement: MetricWithChange;
  conversion: MetricWithChange;
  roas: MetricWithChange;
}

export interface MetricWithChange {
  value: number;
  change: number; // fractional (0.125 = +12.5%)
  target: number;
}

/** Time-series data point for charts. */
export interface TimeSeriesPoint {
  date: string;
  value: number;
}

/** Date range query params. */
export interface DateRangeParams {
  startDate: string; // YYYY-MM-DD
  endDate: string;
}
