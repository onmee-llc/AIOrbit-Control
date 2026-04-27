/**
 * AIOrbit Control — Cloud Functions entry point.
 *
 * Exports all HTTP endpoints and scheduled triggers.
 */

import * as admin from 'firebase-admin';

admin.initializeApp();

// API endpoints
export {ga4} from './api/ga4';
export {pinterest} from './api/pinterest';
export {agents} from './api/agents';
export {githubWorkflows} from './api/github-workflows';
export {insights} from './api/insights';
export {goals} from './api/goals';
export {alerts} from './api/alerts';
export {reports} from './api/reports';
export {masterAgent} from './api/master-agent';

// Cron jobs
export {syncAnalytics} from './cron/sync-analytics';
export {syncPinterest} from './cron/sync-pinterest';
export {masterAgentSync} from './cron/master-agent-sync';
