/**
 * Pinterest Analytics API client.
 *
 * Uses Pinterest API v5 to fetch user account analytics.
 * Requires PINTEREST_ACCESS_TOKEN in environment/secrets.
 */

import {PinterestSnapshot, PinMetric} from '../types/analytics';
import {defineString} from 'firebase-functions/params';

const pinterestToken = defineString('PINTEREST_ACCESS_TOKEN', {
  description: 'Pinterest API v5 access token',
  default: '',
});

const BASE_URL = 'https://api.pinterest.com/v5';

async function pinterestFetch(path: string): Promise<unknown> {
  const token = pinterestToken.value();
  if (!token) throw new Error('PINTEREST_ACCESS_TOKEN not configured');

  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {Authorization: `Bearer ${token}`},
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Pinterest API ${res.status}: ${body}`);
  }
  return res.json();
}

interface PinterestAnalyticsRow {
  DATE: string;
  IMPRESSION: number;
  SAVE: number;
  PIN_CLICK: number;
  CLOSEUP: number;
}

/**
 * Fetch daily analytics for a Pinterest user account.
 */
export async function fetchPinterestDailyMetrics(
  siteId: string,
  startDate: string,
  endDate: string,
): Promise<Omit<PinterestSnapshot, 'fetchedAt'>[]> {
  const data = (await pinterestFetch(
    `/user_account/analytics?start_date=${startDate}&end_date=${endDate}` +
      `&metric_types=IMPRESSION,SAVE,PIN_CLICK,CLOSEUP` +
      `&app_types=ALL&split_field=NO_SPLIT`,
  )) as {all: {daily_metrics: PinterestAnalyticsRow[]}};

  const rows = data?.all?.daily_metrics ?? [];

  return rows.map((row) => ({
    siteId,
    date: row.DATE,
    impressions: row.IMPRESSION ?? 0,
    saves: row.SAVE ?? 0,
    clicks: row.PIN_CLICK ?? 0,
    closeups: row.CLOSEUP ?? 0,
    engagement: (row.SAVE ?? 0) + (row.PIN_CLICK ?? 0) + (row.CLOSEUP ?? 0),
    topPins: [], // populated separately via /pins/analytics
  }));
}

/**
 * Fetch top performing pins.
 */
export async function fetchTopPins(limit = 10): Promise<PinMetric[]> {
  const data = (await pinterestFetch(
    `/pins?page_size=${limit}&pin_filter=exclude_native&creative_types=REGULAR`,
  )) as {items: Array<{id: string; title: string}>};

  const pins = data?.items ?? [];

  // For each pin fetch analytics (last 30 days)
  const now = new Date();
  const endDate = now.toISOString().split('T')[0];
  const start = new Date(now);
  start.setDate(start.getDate() - 30);
  const startDate = start.toISOString().split('T')[0];

  const results: PinMetric[] = [];
  for (const pin of pins.slice(0, 5)) {
    try {
      const analytics = (await pinterestFetch(
        `/pins/${pin.id}/analytics?start_date=${startDate}&end_date=${endDate}` +
          `&metric_types=IMPRESSION,SAVE,PIN_CLICK&app_types=ALL`,
      )) as {all?: {lifetime_metrics?: {IMPRESSION?: number; SAVE?: number; PIN_CLICK?: number}}};

      const m = analytics?.all?.lifetime_metrics ?? {};
      results.push({
        pinId: pin.id,
        title: pin.title || 'Untitled',
        impressions: m.IMPRESSION ?? 0,
        saves: m.SAVE ?? 0,
        clicks: m.PIN_CLICK ?? 0,
      });
    } catch {
      // Skip pins that fail individual analytics fetch
    }
  }

  return results;
}
