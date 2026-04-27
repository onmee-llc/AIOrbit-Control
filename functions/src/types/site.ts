/** Site configuration stored in Firestore. */
export interface SiteConfig {
  id: string; // 'gearpickle' | 'tssaudio' | 'onmee'
  name: string;
  domain: string;
  ga4PropertyId: string;
  pinterestAccountId?: string;
  active: boolean;
}

/** Site health status. */
export type HealthStatus = 'healthy' | 'warning' | 'critical' | 'unknown';

export interface SiteHealth {
  siteId: string;
  status: HealthStatus;
  uptime: number; // percentage 0-100
  lastChecked: string; // ISO 8601
  responseTimeMs: number;
}
