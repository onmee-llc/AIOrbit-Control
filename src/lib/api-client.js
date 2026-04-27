/**
 * @fileoverview AIOrbit Control — Client-side API wrapper.
 *
 * All dashboard data fetching goes through this module.
 * Talks to Firebase Cloud Functions at /api/*.
 *
 * In development (no functions deployed), falls back to mock data
 * so the dashboard still works locally.
 */

import {store} from './store';

const API_BASE = '/api';

// ============================================================================
// Generic fetch helper
// ============================================================================

async function apiFetch(path, params = {}) {
  const url = new URL(`${API_BASE}${path}`, window.location.origin);
  for (const [k, v] of Object.entries(params)) {
    if (v !== null && v !== undefined) url.searchParams.set(k, String(v));
  }

  const res = await fetch(url.toString());
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `API error ${res.status}`);
  }
  return res.json();
}

// ============================================================================
// Date range helpers
// ============================================================================

function getDateRange() {
  const state = store.getState();
  const {preset, start, end} = state.dateRange || {};

  if (start && end) return {startDate: start, endDate: end};

  const now = new Date();
  const endDate = now.toISOString().split('T')[0];
  const s = new Date(now);

  switch (preset) {
    case 'last7days':
      s.setDate(s.getDate() - 7);
      break;
    case 'last90days':
      s.setDate(s.getDate() - 90);
      break;
    case 'last30days':
    default:
      s.setDate(s.getDate() - 30);
      break;
  }

  return {startDate: s.toISOString().split('T')[0], endDate};
}

// ============================================================================
// Mock data fallback (for local dev without Cloud Functions)
// ============================================================================

function generateMockTimeSeries(days, base, variance) {
  const data = [];
  const now = new Date();
  for (let i = days; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    data.push({
      date: d.toISOString().split('T')[0],
      sessions: base + Math.round((Math.random() - 0.5) * 2 * variance),
      users: Math.round(base * 0.7 + (Math.random() - 0.5) * variance),
      pageviews: Math.round(base * 2.1 + (Math.random() - 0.5) * variance * 3),
      bounceRate: 0.45 + Math.random() * 0.15,
      avgSessionDuration: 120 + Math.random() * 60,
      revenue: Math.round(base * 0.3 + (Math.random() - 0.5) * variance * 0.4),
      conversions: Math.round(base * 0.02 + Math.random() * 5),
      source: 'ga4',
    });
  }
  return data;
}

const MOCK_KPI = {
  traffic: {value: 48520, change: 0.125, target: 50000},
  revenue: {value: 12340, change: 0.082, target: 15000},
  engagement: {value: 8750, change: -0.032, target: 10000},
  conversion: {value: 2.3, change: 0.15, target: 2.5},
  roas: {value: 3.8, change: 0.05, target: 4.0},
};

const MOCK_ANALYTICS = {
  gearpickle: generateMockTimeSeries(30, 1600, 400),
  tssaudio: generateMockTimeSeries(30, 800, 200),
  onmee: generateMockTimeSeries(30, 500, 150),
};

const MOCK_PINTEREST = {
  gearpickle: Array.from({length: 30}, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (30 - i));
    return {
      date: d.toISOString().split('T')[0],
      impressions: 5000 + Math.round(Math.random() * 2000),
      saves: 200 + Math.round(Math.random() * 100),
      clicks: 300 + Math.round(Math.random() * 150),
      closeups: 100 + Math.round(Math.random() * 80),
    };
  }),
};

const MOCK_HEALTH = {
  gearpickle: {status: 'healthy', uptime: 99.9, lastChecked: '2 min ago'},
  tssaudio: {status: 'healthy', uptime: 99.7, lastChecked: '3 min ago'},
  onmee: {status: 'warning', uptime: 97.2, lastChecked: '1 min ago'},
};

let useMock = false;

// ============================================================================
// Public API
// ============================================================================

/**
 * Fetch KPI aggregate data (all sites or single site).
 */
export async function fetchKpiData(siteId = null) {
  const {startDate, endDate} = getDateRange();
  try {
    const data = await apiFetch('/analytics/ga4/kpi', {
      startDate,
      endDate,
      siteId,
    });
    useMock = false;
    return data;
  } catch {
    useMock = true;
    return MOCK_KPI;
  }
}

/**
 * Fetch GA4 time-series analytics for a site.
 */
export async function fetchAnalytics(siteId) {
  const {startDate, endDate} = getDateRange();
  try {
    const data = await apiFetch('/analytics/ga4', {siteId, startDate, endDate});
    useMock = false;
    return data.data || [];
  } catch {
    useMock = true;
    return MOCK_ANALYTICS[siteId] || [];
  }
}

/**
 * Fetch Pinterest analytics for a site.
 */
export async function fetchPinterestData(siteId) {
  const {startDate, endDate} = getDateRange();
  try {
    const data = await apiFetch('/analytics/pinterest', {
      siteId,
      startDate,
      endDate,
    });
    useMock = false;
    return data.data || [];
  } catch {
    useMock = true;
    return MOCK_PINTEREST[siteId] || [];
  }
}

/**
 * Fetch site health status for all sites.
 */
export async function fetchSiteHealth() {
  try {
    const data = await apiFetch('/sites/health');
    useMock = false;
    return data;
  } catch {
    useMock = true;
    return MOCK_HEALTH;
  }
}

/**
 * Returns true if the client is using mock data (API unreachable).
 */
export function isUsingMockData() {
  return useMock;
}

/**
 * Load all dashboard data into the store.
 * Called on page init — fetches KPI + health in parallel.
 */
export async function loadDashboardData() {
  const state = store.getState();
  const siteId = state.activeSiteId === 'all' ? null : state.activeSiteId;

  store.setState({kpiLoading: true, alertsLoading: true});

  const [kpiData, siteHealthMap] = await Promise.all([
    fetchKpiData(siteId),
    fetchSiteHealth(),
  ]);

  store.setState({
    kpiData,
    kpiLoading: false,
    siteHealthMap,
    alertsLoading: false,
  });
}
