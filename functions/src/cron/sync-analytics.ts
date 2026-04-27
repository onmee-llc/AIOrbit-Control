/**
 * Scheduled job: sync GA4 analytics data to Firestore.
 *
 * Runs every hour — pulls yesterday + today data for all active sites.
 */

import {onSchedule} from 'firebase-functions/v2/scheduler';
import * as admin from 'firebase-admin';
import {getAllSites, writeAnalyticsSnapshot} from '../lib/firestore';
import {fetchGA4DailyMetrics} from '../lib/ga4-client';

export const syncAnalytics = onSchedule('every 1 hours', async () => {
  const sites = await getAllSites();
  const now = new Date();
  const endDate = now.toISOString().split('T')[0];
  const start = new Date(now);
  start.setDate(start.getDate() - 1);
  const startDate = start.toISOString().split('T')[0];

  for (const site of sites) {
    if (!site.ga4PropertyId) continue;

    try {
      const rows = await fetchGA4DailyMetrics(site.id, {
        propertyId: site.ga4PropertyId,
        startDate,
        endDate,
      });

      for (const row of rows) {
        await writeAnalyticsSnapshot({
          ...row,
          fetchedAt: admin.firestore.Timestamp.now(),
        });
      }

      console.log(`[sync-analytics] ${site.id}: synced ${rows.length} rows`);
    } catch (err) {
      console.error(`[sync-analytics] ${site.id} failed:`, err);
    }
  }
});
