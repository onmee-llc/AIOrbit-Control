/**
 * Scheduled job: sync Pinterest analytics data to Firestore.
 *
 * Runs daily at 06:00 UTC — pulls last 7 days for sites with Pinterest configured.
 */

import {onSchedule} from 'firebase-functions/v2/scheduler';
import * as admin from 'firebase-admin';
import {getAllSites, writePinterestSnapshot} from '../lib/firestore';
import {fetchPinterestDailyMetrics} from '../lib/pinterest-client';

export const syncPinterest = onSchedule('every day 06:00', async () => {
  const sites = await getAllSites();
  const now = new Date();
  const endDate = now.toISOString().split('T')[0];
  const start = new Date(now);
  start.setDate(start.getDate() - 7);
  const startDate = start.toISOString().split('T')[0];

  for (const site of sites) {
    if (!site.pinterestAccountId) continue;

    try {
      const rows = await fetchPinterestDailyMetrics(site.id, startDate, endDate);

      for (const row of rows) {
        await writePinterestSnapshot({
          ...row,
          fetchedAt: admin.firestore.Timestamp.now(),
        });
      }

      console.log(`[sync-pinterest] ${site.id}: synced ${rows.length} rows`);
    } catch (err) {
      console.error(`[sync-pinterest] ${site.id} failed:`, err);
    }
  }
});
