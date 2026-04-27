/**
 * GA4 Data API client — wraps @google-analytics/data for AIOrbit sites.
 */

import {BetaAnalyticsDataClient} from '@google-analytics/data';
import {AnalyticsSnapshot} from '../types/analytics';

const client = new BetaAnalyticsDataClient();

interface GA4QueryParams {
  propertyId: string;
  startDate: string;
  endDate: string;
}

/**
 * Fetch daily analytics rows from GA4 for a given date range.
 * Returns one AnalyticsSnapshot per day.
 */
export async function fetchGA4DailyMetrics(
  siteId: string,
  params: GA4QueryParams,
): Promise<Omit<AnalyticsSnapshot, 'fetchedAt'>[]> {
  const [response] = await client.runReport({
    property: `properties/${params.propertyId}`,
    dateRanges: [{startDate: params.startDate, endDate: params.endDate}],
    dimensions: [{name: 'date'}],
    metrics: [
      {name: 'sessions'},
      {name: 'totalUsers'},
      {name: 'screenPageViews'},
      {name: 'bounceRate'},
      {name: 'averageSessionDuration'},
      {name: 'purchaseRevenue'},
      {name: 'conversions'},
    ],
    orderBys: [{dimension: {dimensionName: 'date'}, desc: false}],
  });

  if (!response.rows) return [];

  return response.rows.map((row) => {
    const rawDate = row.dimensionValues?.[0]?.value ?? '';
    // GA4 returns date as YYYYMMDD — convert to YYYY-MM-DD
    const date = `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`;
    const vals = row.metricValues ?? [];

    return {
      siteId,
      date,
      sessions: Number(vals[0]?.value ?? 0),
      users: Number(vals[1]?.value ?? 0),
      pageviews: Number(vals[2]?.value ?? 0),
      bounceRate: Number(vals[3]?.value ?? 0),
      avgSessionDuration: Number(vals[4]?.value ?? 0),
      revenue: Number(vals[5]?.value ?? 0),
      conversions: Number(vals[6]?.value ?? 0),
      source: 'ga4' as const,
    };
  });
}

/**
 * Fetch aggregate totals for a date range (single row — no date dimension).
 */
export async function fetchGA4Totals(
  propertyId: string,
  startDate: string,
  endDate: string,
): Promise<{sessions: number; users: number; revenue: number; conversions: number}> {
  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{startDate, endDate}],
    metrics: [
      {name: 'sessions'},
      {name: 'totalUsers'},
      {name: 'purchaseRevenue'},
      {name: 'conversions'},
    ],
  });

  const vals = response.rows?.[0]?.metricValues ?? [];
  return {
    sessions: Number(vals[0]?.value ?? 0),
    users: Number(vals[1]?.value ?? 0),
    revenue: Number(vals[2]?.value ?? 0),
    conversions: Number(vals[3]?.value ?? 0),
  };
}
