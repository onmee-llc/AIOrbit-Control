/**
 * @fileoverview AIOrbit Control — Chart rendering module.
 *
 * Initializes Chart.js instances on dashboard canvas elements and
 * provides helpers for common chart configurations.
 *
 * Tree-shakes Chart.js — only registers Line chart + required components.
 */

import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  TimeScale,
  Filler,
  Legend,
  Tooltip,
} from 'chart.js';
import 'chartjs-adapter-luxon';

// Register only what we use (Line charts with time axis)
Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  TimeScale,
  Filler,
  Legend,
  Tooltip,
);

// ============================================================================
// Default Theme (matches --ao-* design tokens)
// ============================================================================

const COLORS = {
  cyan: '#00F0FF',
  cyanDim: 'rgba(0, 240, 255, 0.12)',
  purple: '#8B5CF6',
  purpleDim: 'rgba(139, 92, 246, 0.12)',
  violet: '#A855F7',
  green: '#10B981',
  yellow: '#F59E0B',
  red: '#EF4444',
  textPrimary: '#FFFFFF',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  gridLine: 'rgba(255, 255, 255, 0.06)',
  surface2: '#111D35',
};

// Site-specific color mapping
const SITE_COLORS = {
  gearpickle: {border: COLORS.cyan, bg: COLORS.cyanDim},
  tssaudio: {border: COLORS.purple, bg: COLORS.purpleDim},
  onmee: {border: COLORS.violet, bg: 'rgba(168, 85, 247, 0.12)'},
};

// ============================================================================
// Chart.js Global Defaults
// ============================================================================

Chart.defaults.color = COLORS.textSecondary;
Chart.defaults.font.family = "'Google Sans', 'Segoe UI', system-ui, sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.animation = false;
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.pointStyleWidth = 8;
Chart.defaults.plugins.tooltip.backgroundColor = COLORS.surface2;
Chart.defaults.plugins.tooltip.borderColor = 'rgba(255,255,255,0.1)';
Chart.defaults.plugins.tooltip.borderWidth = 1;
Chart.defaults.plugins.tooltip.cornerRadius = 8;
Chart.defaults.plugins.tooltip.padding = 12;

// ============================================================================
// Mock Data (Phase 1 — replaced by API calls in Phase 2)
// ============================================================================

function generateMockTimeSeries(days, baseValue, variance) {
  const data = [];
  const now = new Date();
  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const value = baseValue + Math.round((Math.random() - 0.5) * 2 * variance);
    data.push({x: date.toISOString().split('T')[0], y: Math.max(0, value)});
  }
  return data;
}

const MOCK_DATA = {
  traffic: {
    gearpickle: generateMockTimeSeries(30, 1600, 400),
    tssaudio: generateMockTimeSeries(30, 800, 200),
    onmee: generateMockTimeSeries(30, 500, 150),
  },
  revenue: {
    gearpickle: generateMockTimeSeries(30, 500, 150),
    tssaudio: generateMockTimeSeries(30, 200, 80),
    onmee: generateMockTimeSeries(30, 100, 50),
  },
};

// ============================================================================
// Chart Factory
// ============================================================================

const chartInstances = new Map();

function createLineChart(canvasId, datasets, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  // Destroy existing chart on same canvas
  if (chartInstances.has(canvasId)) {
    chartInstances.get(canvasId).destroy();
  }

  const chart = new Chart(canvas, {
    type: 'line',
    data: {datasets},
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      scales: {
        x: {
          type: 'time',
          time: {unit: 'day', displayFormats: {day: 'MMM d'}},
          grid: {color: COLORS.gridLine},
          ticks: {maxTicksLimit: 8},
        },
        y: {
          beginAtZero: true,
          grid: {color: COLORS.gridLine},
          ticks: {maxTicksLimit: 6},
          ...options.yScale,
        },
      },
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
        },
        ...options.plugins,
      },
    },
  });

  chartInstances.set(canvasId, chart);
  return chart;
}

// ============================================================================
// Overview Charts
// ============================================================================

function renderOverviewTrafficChart() {
  createLineChart('canvas-traffic-trend', [
    {
      label: 'GearPickle',
      data: MOCK_DATA.traffic.gearpickle,
      borderColor: SITE_COLORS.gearpickle.border,
      backgroundColor: SITE_COLORS.gearpickle.bg,
      fill: true,
      tension: 0.3,
    },
    {
      label: 'TSS Audio',
      data: MOCK_DATA.traffic.tssaudio,
      borderColor: SITE_COLORS.tssaudio.border,
      backgroundColor: SITE_COLORS.tssaudio.bg,
      fill: true,
      tension: 0.3,
    },
    {
      label: 'Onmee',
      data: MOCK_DATA.traffic.onmee,
      borderColor: SITE_COLORS.onmee.border,
      backgroundColor: SITE_COLORS.onmee.bg,
      fill: true,
      tension: 0.3,
    },
  ]);
}

function renderOverviewRevenueChart() {
  createLineChart(
    'canvas-revenue-trend',
    [
      {
        label: 'GearPickle',
        data: MOCK_DATA.revenue.gearpickle,
        borderColor: SITE_COLORS.gearpickle.border,
        backgroundColor: SITE_COLORS.gearpickle.bg,
        fill: true,
        tension: 0.3,
      },
      {
        label: 'TSS Audio',
        data: MOCK_DATA.revenue.tssaudio,
        borderColor: SITE_COLORS.tssaudio.border,
        backgroundColor: SITE_COLORS.tssaudio.bg,
        fill: true,
        tension: 0.3,
      },
      {
        label: 'Onmee',
        data: MOCK_DATA.revenue.onmee,
        borderColor: SITE_COLORS.onmee.border,
        backgroundColor: SITE_COLORS.onmee.bg,
        fill: true,
        tension: 0.3,
      },
    ],
    {
      yScale: {
        ticks: {
          callback: (v) => '$' + v.toLocaleString(),
        },
      },
    },
  );
}

// ============================================================================
// Site Detail Charts
// ============================================================================

function renderSiteSessionsChart(siteId) {
  const canvasId = `canvas-${siteId}-sessions`;
  const data = MOCK_DATA.traffic[siteId];
  if (!data) return;

  const colors = SITE_COLORS[siteId] || SITE_COLORS.gearpickle;
  createLineChart(canvasId, [
    {
      label: 'Sessions',
      data,
      borderColor: colors.border,
      backgroundColor: colors.bg,
      fill: true,
      tension: 0.3,
    },
  ]);
}

function renderSiteRevenueChart(siteId) {
  const canvasId = `canvas-${siteId}-revenue`;
  const data = MOCK_DATA.revenue[siteId];
  if (!data) return;

  const colors = SITE_COLORS[siteId] || SITE_COLORS.gearpickle;
  createLineChart(
    canvasId,
    [
      {
        label: 'Revenue',
        data,
        borderColor: colors.border,
        backgroundColor: colors.bg,
        fill: true,
        tension: 0.3,
      },
    ],
    {
      yScale: {
        ticks: {callback: (v) => '$' + v.toLocaleString()},
      },
    },
  );
}

// ============================================================================
// Initialize Charts — called once when this module is dynamically imported
// ============================================================================

function initCharts() {
  const path = window.location.pathname;

  // Overview page
  if (path === '/dashboard/' || path === '/dashboard') {
    renderOverviewTrafficChart();
    renderOverviewRevenueChart();
  }

  // Site detail pages
  const siteMatch = path.match(/\/dashboard\/sites\/(\w+)\/?$/);
  if (siteMatch) {
    const siteId = siteMatch[1];
    renderSiteSessionsChart(siteId);
    renderSiteRevenueChart(siteId);
  }
}

// Run immediately — this module is only loaded via dynamic import()
// after the DOM is ready and canvas elements are confirmed to exist.
initCharts();

export {createLineChart, chartInstances, COLORS, SITE_COLORS};
