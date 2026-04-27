/**
 * Pinterest Analytics API endpoint.
 *
 * GET /api/analytics/pinterest?siteId=X&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 */

import {onRequest} from 'firebase-functions/v2/https';
import {getSiteConfig, getPinterestRange} from '../lib/firestore';

export const pinterest = onRequest({cors: true}, async (req, res) => {
  const {siteId, startDate, endDate} = req.query as Record<string, string>;

  if (!siteId || !startDate || !endDate) {
    res.status(400).json({error: 'Missing required params: siteId, startDate, endDate'});
    return;
  }

  const site = await getSiteConfig(siteId);
  if (!site) {
    res.status(404).json({error: `Site not found: ${siteId}`});
    return;
  }

  if (!site.pinterestAccountId) {
    res.json({siteId, startDate, endDate, data: [], message: 'Pinterest not configured for this site'});
    return;
  }

  const snapshots = await getPinterestRange(siteId, startDate, endDate);
  res.json({siteId, startDate, endDate, data: snapshots});
});
