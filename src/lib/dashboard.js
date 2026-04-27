/**
 * @fileoverview AIOrbit Control — Dashboard entry point.
 *
 * Initializes the dashboard shell: sidebar toggle, site selector,
 * and delegates to feature-specific modules.
 */

import {store} from './store';

// Register Lit Web Components
import './components/Dashboard/KpiCard';
import './components/Dashboard/SiteHealthCard';
import './components/Dashboard/MetricChart';
import './components/Dashboard/DateRangePicker';
import './components/Dashboard/DataTable';
import './components/Agent/AgentPlanViewer';
import './components/Agent/ExecutionLog';
import './components/Agent/PlanVersionHistory';
import './components/Workflow/WorkflowStatus';
import './components/Workflow/JobTimeline';
import './components/Insights/InsightCard';
import './components/Insights/SWOTPanel';
import './components/Insights/RecommendationList';
import './components/Dashboard/GaugeChart';
import './components/Dashboard/ProgressBar';
import './components/Shared/StatusIndicator';
import './components/Shared/LoadingSkeleton';
import './components/Shared/EmptyState';
import './components/Shared/AlertBanner';

// ============================================================================
// Sidebar Toggle (mobile)
// ============================================================================

function initSidebar() {
  const toggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('dashboard-sidebar');
  if (!toggle || !sidebar) return;

  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('is-open');
  });

  // Close sidebar when clicking outside on mobile
  document.addEventListener('click', (e) => {
    if (
      sidebar.classList.contains('is-open') &&
      !sidebar.contains(e.target) &&
      e.target !== toggle
    ) {
      sidebar.classList.remove('is-open');
    }
  });
}

// ============================================================================
// Expandable Nav Items
// ============================================================================

function initNavExpanders() {
  const expandables = document.querySelectorAll(
    '.dashboard-sidebar__link--expandable',
  );

  expandables.forEach((btn) => {
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
    });
  });

  // Auto-expand the section that contains the current page
  const currentPath = window.location.pathname;
  const sublinks = document.querySelectorAll('.dashboard-sidebar__sublink');
  sublinks.forEach((link) => {
    if (link.getAttribute('href') === currentPath) {
      link.closest('.dashboard-sidebar__subitem')?.classList.add('is-active');
      const parentBtn = link
        .closest('.dashboard-sidebar__item')
        ?.querySelector('.dashboard-sidebar__link--expandable');
      if (parentBtn) {
        parentBtn.setAttribute('aria-expanded', 'true');
      }
    }
  });
}

// ============================================================================
// Site Selector
// ============================================================================

function initSiteSelector() {
  const selector = document.getElementById('site-selector');
  if (!selector) return;

  selector.addEventListener('change', (e) => {
    store.setState({activeSiteId: e.target.value});
  });
}

// ============================================================================
// Initialize Dashboard
// ============================================================================

function initDashboard() {
  initSidebar();
  initNavExpanders();
  initSiteSelector();

  // Lazy-load charts only when canvas elements exist on the page
  if (document.querySelector('.chart-container__canvas')) {
    import('./dashboard-charts.js').catch((err) => {
      console.warn('[AIOrbit Control] Chart module failed to load:', err);
    });
  }

  // Load workflow runs on /dashboard/workflows/ page
  if (document.getElementById('workflow-run-list')) {
    loadWorkflowRuns();
  }

  // Load insights on /dashboard/insights/ page
  if (document.getElementById('insights-list')) {
    loadInsights();
  }

  // Load top insights on Command Center overview
  if (document.getElementById('top-insights-list')) {
    loadTopInsights();
  }

  // Load goals on /dashboard/goals/ page
  if (document.getElementById('goals-gauges')) {
    loadGoals();
  }

  // Load goal summary on Command Center overview
  if (document.getElementById('overview-goals')) {
    loadOverviewGoals();
  }

  // Wire compare button
  const compareBtn = document.getElementById('btn-compare');
  if (compareBtn) {
    compareBtn.addEventListener('click', runCrossSiteCompare);
  }

  // Load reports on /dashboard/reports/ page
  if (document.getElementById('reports-list')) {
    loadReports();
  }

  // Wire generate report button
  const genReportBtn = document.getElementById('btn-generate-report');
  if (genReportBtn) {
    genReportBtn.addEventListener('click', generateReport);
  }

  console.log('[AIOrbit Control] Dashboard initialized');
}

// ============================================================================
// Workflow Loading
// ============================================================================

async function loadWorkflowRuns() {
  const container = document.getElementById('workflow-run-list');
  if (!container) return;

  try {
    const res = await fetch('/api/workflows?per_page=15');
    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();
    const runs = data.runs || [];

    if (!runs.length) {
      container.innerHTML =
        '<empty-state message="No workflow runs found"></empty-state>';
      return;
    }

    container.innerHTML = runs
      .map(
        (run) => `
      <workflow-status
        run-name="${run.name}"
        run-number="${run.runNumber}"
        status="${run.status}"
        conclusion="${run.conclusion || ''}"
        branch="${run.branch}"
        event="${run.event}"
        created-at="${run.createdAt}"
        html-url="${run.htmlUrl}"
      ></workflow-status>
    `,
      )
      .join('');
  } catch {
    container.innerHTML =
      '<empty-state message="Could not load workflows — API unavailable"></empty-state>';
  }
}

// ============================================================================
// Insights Loading
// ============================================================================

async function loadInsights() {
  const container = document.getElementById('insights-list');
  if (!container) return;

  try {
    const res = await fetch('/api/insights?limit=20');
    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();
    const items = data.insights || [];

    if (!items.length) {
      container.innerHTML =
        '<empty-state message="No insights yet — trigger an AI analysis from the API"></empty-state>';
      return;
    }

    container.innerHTML = items.map((i) => renderInsightCard(i)).join('');
  } catch {
    container.innerHTML =
      '<empty-state message="Could not load insights — API unavailable"></empty-state>';
  }
}

// ============================================================================
// Top Insights (Command Center overview — limited to 3)
// ============================================================================

async function loadTopInsights() {
  const container = document.getElementById('top-insights-list');
  if (!container) return;

  try {
    const res = await fetch('/api/insights?limit=3');
    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();
    const items = data.insights || [];

    if (!items.length) {
      container.innerHTML =
        '<empty-state message="No AI insights yet — agents will generate insights once connected"></empty-state>';
      return;
    }

    container.innerHTML = items.map((i) => renderInsightCard(i)).join('');
  } catch {
    container.innerHTML =
      '<empty-state message="AI insights unavailable — connect API to enable"></empty-state>';
  }
}

// ============================================================================
// Overview Goals (Command Center — top 4 gauges)
// ============================================================================

async function loadOverviewGoals() {
  const container = document.getElementById('overview-goals');
  if (!container) return;

  try {
    const res = await fetch('/api/goals');
    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();
    const items = (data.goals || []).slice(0, 4);

    if (!items.length) {
      container.innerHTML =
        '<empty-state message="No goals configured — set targets in Goals page"></empty-state>';
      return;
    }

    container.innerHTML = items
      .map(
        (g) => `
      <gauge-chart
        label="${escapeAttr(g.label)}"
        value="${g.current}"
        target="${g.target}"
        format="${
          g.metric === 'revenue'
            ? 'currency'
            : g.metric === 'conversion'
            ? 'percent'
            : 'number'
        }"
        status="${g.status}"
      ></gauge-chart>
    `,
      )
      .join('');
  } catch {
    container.innerHTML =
      '<empty-state message="Goals unavailable — connect API to enable"></empty-state>';
  }
}

function renderInsightCard(i) {
  return `
    <insight-card
      type="${i.type}"
      severity="${i.severity}"
      title="${escapeAttr(i.title)}"
      summary="${escapeAttr(i.summary)}"
      details="${escapeAttr(i.details)}"
      score="${i.score}"
      metric="${i.metric || ''}"
      actions='${JSON.stringify(i.actionItems || [])}'
    ></insight-card>
  `;
}

// ============================================================================
// Goals Loading
// ============================================================================

async function loadGoals() {
  const gaugeContainer = document.getElementById('goals-gauges');
  const barContainer = document.getElementById('goals-bars');

  try {
    const res = await fetch('/api/goals');
    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();
    const items = data.goals || [];

    if (!items.length) {
      if (gaugeContainer)
        gaugeContainer.innerHTML =
          '<empty-state message="No goals configured yet"></empty-state>';
      return;
    }

    if (gaugeContainer) {
      gaugeContainer.innerHTML = items
        .map(
          (g) => `
        <gauge-chart
          label="${escapeAttr(g.label)}"
          value="${g.current}"
          target="${g.target}"
          format="${
            g.metric === 'revenue'
              ? 'currency'
              : g.metric === 'conversion'
              ? 'percent'
              : 'number'
          }"
          status="${g.status}"
        ></gauge-chart>
      `,
        )
        .join('');
    }

    if (barContainer) {
      barContainer.innerHTML = items
        .map(
          (g) => `
        <progress-bar
          label="${escapeAttr(g.label)} — ${escapeAttr(g.siteId)}"
          value="${g.current}"
          target="${g.target}"
          format="${
            g.metric === 'revenue'
              ? 'currency'
              : g.metric === 'conversion'
              ? 'percent'
              : 'number'
          }"
          status="${g.status}"
          metric="${g.metric}"
        ></progress-bar>
      `,
        )
        .join('');
    }
  } catch {
    if (gaugeContainer)
      gaugeContainer.innerHTML =
        '<empty-state message="Could not load goals — API unavailable"></empty-state>';
  }
}

// ============================================================================
// Cross-Site Comparison
// ============================================================================

async function runCrossSiteCompare() {
  const container = document.getElementById('cross-site-comparison');
  const tableContainer = document.getElementById('comparison-table');
  if (!container) return;

  container.innerHTML = '<loading-skeleton height="200"></loading-skeleton>';

  const today = new Date();
  const endDate = today.toISOString().split('T')[0];
  const start = new Date(today);
  start.setDate(start.getDate() - 30);
  const startDate = start.toISOString().split('T')[0];

  try {
    const res = await fetch('/api/insights/compare', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        siteIds: ['gearpickle', 'tssaudio', 'onmee'],
        startDate,
        endDate,
      }),
    });

    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();

    container.innerHTML = `
      <div class="insight-card insight-card--healthy" style="cursor: default;">
        <div class="insight-card__header">
          <span class="insight-card__icon">🔍</span>
          <div class="insight-card__title-group">
            <span class="insight-card__title">Portfolio Summary</span>
          </div>
        </div>
        <p class="insight-card__summary">${escapeHtml(data.summary)}</p>
      </div>
    `;

    if (tableContainer && data.metrics && data.metrics.length) {
      const sites = data.sites || [];
      const headerCells = sites
        .map((s) => `<th>${escapeHtml(s)}</th>`)
        .join('');
      const rows = data.metrics
        .map((m) => {
          const cells = sites
            .map((s) => `<td>${(m.values[s] ?? '-').toLocaleString()}</td>`)
            .join('');
          return `<tr><td><strong>${escapeHtml(
            m.metric,
          )}</strong></td>${cells}<td>${escapeHtml(
            m.bestPerformer,
          )}</td><td>${escapeHtml(m.insight)}</td></tr>`;
        })
        .join('');

      tableContainer.innerHTML = `
        <table class="data-table">
          <thead><tr><th>Metric</th>${headerCells}<th>Best</th><th>Insight</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    }
  } catch {
    container.innerHTML =
      '<empty-state message="Could not generate comparison — API unavailable"></empty-state>';
  }
}

// ============================================================================
// Utility
// ============================================================================

function escapeAttr(str) {
  return String(str || '')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ============================================================================
// Reports Loading
// ============================================================================

async function loadReports() {
  const container = document.getElementById('reports-list');
  if (!container) return;

  try {
    const res = await fetch('/api/reports?limit=20');
    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();
    const items = data.reports || [];

    if (!items.length) {
      container.innerHTML =
        '<empty-state message="No reports generated yet"></empty-state>';
      return;
    }

    container.innerHTML = items
      .map(
        (r) => `
      <div class="report-card">
        <span class="report-card__icon">📄</span>
        <div class="report-card__info">
          <span class="report-card__title">${escapeHtml(r.title)}</span>
          <span class="report-card__meta">${r.periodStart} — ${r.periodEnd} · ${
          r.period
        }</span>
          ${
            r.summary
              ? `<p style="font-size:0.8125rem;color:var(--ao-text-secondary);margin:0.25rem 0 0">${escapeHtml(
                  r.summary,
                )}</p>`
              : ''
          }
        </div>
        <span class="report-card__status report-card__status--${r.status}">${
          r.status
        }</span>
      </div>
    `,
      )
      .join('');
  } catch {
    container.innerHTML =
      '<empty-state message="Could not load reports — API unavailable"></empty-state>';
  }
}

async function generateReport() {
  const container = document.getElementById('reports-list');
  const siteSelect = document.getElementById('report-site-select');
  const siteId = siteSelect ? siteSelect.value : 'gearpickle';

  if (container) {
    container.innerHTML = '<loading-skeleton height="100"></loading-skeleton>';
  }

  const today = new Date();
  const endDate = today.toISOString().split('T')[0];
  const start = new Date(today);
  start.setDate(start.getDate() - 30);
  const startDate = start.toISOString().split('T')[0];

  try {
    const res = await fetch('/api/reports/generate', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({siteId, period: 'monthly', startDate, endDate}),
    });

    if (!res.ok) throw new Error(`${res.status}`);
    // Reload the list
    loadReports();
  } catch {
    if (container) {
      container.innerHTML =
        '<empty-state message="Report generation failed"></empty-state>';
    }
  }
}

// Boot when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDashboard);
} else {
  initDashboard();
}
