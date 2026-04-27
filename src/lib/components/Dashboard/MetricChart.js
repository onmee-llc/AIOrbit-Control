import {html} from 'lit';
import {BaseStateElement} from '../BaseStateElement';

/**
 * <metric-chart> — Reusable chart wrapper that fetches data from the store
 * and delegates rendering to dashboard-charts.js.
 *
 * Attributes:
 *   chart-id   — Unique canvas ID
 *   site-id    — Site to display data for
 *   metric     — 'sessions' | 'revenue' | 'pinterest'
 *   label      — Display title
 */
export class MetricChart extends BaseStateElement {
  static get properties() {
    return {
      chartId: {type: String, attribute: 'chart-id'},
      siteId: {type: String, attribute: 'site-id'},
      metric: {type: String},
      label: {type: String},
      loading: {type: Boolean, state: true},
      hasData: {type: Boolean, state: true},
    };
  }

  constructor() {
    super();
    this.chartId = '';
    this.siteId = '';
    this.metric = 'sessions';
    this.label = '';
    this.loading = true;
    this.hasData = false;
    this._chart = null;
  }

  onStateChanged({activeSiteId, dateRange}) {
    // Re-render chart when site or date range changes
    if (
      this._prevSiteId !== activeSiteId ||
      this._prevPreset !== dateRange?.preset
    ) {
      this._prevSiteId = activeSiteId;
      this._prevPreset = dateRange?.preset;
      this._loadChart();
    }
  }

  firstUpdated() {
    this._loadChart();
  }

  async _loadChart() {
    if (!this.chartId) return;

    this.loading = true;

    try {
      const {fetchAnalytics, fetchPinterestData} = await import(
        '../../api-client.js'
      );
      const siteId = this.siteId || 'gearpickle';
      let data;

      if (this.metric === 'pinterest') {
        data = await fetchPinterestData(siteId);
      } else {
        data = await fetchAnalytics(siteId);
      }

      if (!data || data.length === 0) {
        this.hasData = false;
        this.loading = false;
        return;
      }

      this.hasData = true;
      this.loading = false;

      // Wait for render, then draw chart on canvas
      await this.updateComplete;
      this._renderChart(data);
    } catch {
      this.hasData = false;
      this.loading = false;
    }
  }

  async _renderChart(data) {
    const canvas = this.querySelector(`#${this.chartId}`);
    if (!canvas) return;

    const {createLineChart, COLORS, SITE_COLORS} = await import(
      '../../dashboard-charts.js'
    );
    const colors = SITE_COLORS[this.siteId] || {
      border: COLORS.cyan,
      bg: 'rgba(0,240,255,0.12)',
    };

    let datasets;
    let yScale;

    if (this.metric === 'sessions') {
      datasets = [
        {
          label: 'Sessions',
          data: data.map((d) => ({x: d.date, y: d.sessions})),
          borderColor: colors.border,
          backgroundColor: colors.bg,
          fill: true,
          tension: 0.3,
        },
      ];
    } else if (this.metric === 'revenue') {
      datasets = [
        {
          label: 'Revenue',
          data: data.map((d) => ({x: d.date, y: d.revenue})),
          borderColor: colors.border,
          backgroundColor: colors.bg,
          fill: true,
          tension: 0.3,
        },
      ];
      yScale = {ticks: {callback: (v) => '$' + v.toLocaleString()}};
    } else if (this.metric === 'pinterest') {
      datasets = [
        {
          label: 'Impressions',
          data: data.map((d) => ({x: d.date, y: d.impressions})),
          borderColor: COLORS.cyan,
          backgroundColor: 'rgba(0,240,255,0.12)',
          fill: true,
          tension: 0.3,
        },
        {
          label: 'Saves',
          data: data.map((d) => ({x: d.date, y: d.saves})),
          borderColor: COLORS.purple,
          backgroundColor: 'rgba(139,92,246,0.12)',
          fill: true,
          tension: 0.3,
        },
      ];
    }

    if (this._chart) {
      this._chart.destroy();
    }

    this._chart = createLineChart(
      this.chartId,
      datasets,
      yScale ? {yScale} : {},
    );
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._chart) {
      this._chart.destroy();
      this._chart = null;
    }
  }

  render() {
    if (this.loading) {
      return html`
        <div class="chart-container">
          <div class="chart-container__header">
            <span class="chart-container__title">${this.label}</span>
          </div>
          <div class="chart-container__wrap">
            <loading-skeleton width="100%" height="100%"></loading-skeleton>
          </div>
        </div>
      `;
    }

    if (!this.hasData) {
      return html`
        <div class="chart-container">
          <div class="chart-container__header">
            <span class="chart-container__title">${this.label}</span>
          </div>
          <empty-state
            message="No data available for this period"
          ></empty-state>
        </div>
      `;
    }

    return html`
      <div class="chart-container">
        <div class="chart-container__header">
          <span class="chart-container__title">${this.label}</span>
        </div>
        <div class="chart-container__wrap">
          <canvas class="chart-container__canvas" id="${this.chartId}"></canvas>
        </div>
      </div>
    `;
  }
}

customElements.define('metric-chart', MetricChart);
