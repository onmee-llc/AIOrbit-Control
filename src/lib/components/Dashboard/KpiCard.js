import {html} from 'lit';
import {BaseStateElement} from '../BaseStateElement';

/**
 * <kpi-card> — Displays a single KPI metric with value, change indicator,
 * and comparison period.
 *
 * Attributes:
 *   metric   — KPI identifier (traffic, revenue, engagement, conversion, roas)
 *   label    — Display label
 *   icon     — Emoji or icon string
 *   format   — 'number' | 'currency' | 'percent' | 'multiplier'
 */
export class KpiCard extends BaseStateElement {
  static get properties() {
    return {
      metric: {type: String},
      label: {type: String},
      icon: {type: String},
      format: {type: String},
      value: {type: Number, state: true},
      change: {type: Number, state: true},
      target: {type: Number, state: true},
      loading: {type: Boolean, state: true},
    };
  }

  constructor() {
    super();
    this.metric = '';
    this.label = '';
    this.icon = '📊';
    this.format = 'number';
    this.value = null;
    this.change = null;
    this.target = null;
    this.loading = true;
  }

  onStateChanged({kpiData, kpiLoading}) {
    this.loading = kpiLoading;
    if (kpiData && this.metric && kpiData[this.metric]) {
      const d = kpiData[this.metric];
      this.value = d.value ?? null;
      this.change = d.change ?? null;
      this.target = d.target ?? null;
    }
  }

  _formatValue(val) {
    if (val === null || val === undefined) return '—';
    switch (this.format) {
      case 'currency':
        return (
          '$' + Number(val).toLocaleString('en-US', {maximumFractionDigits: 0})
        );
      case 'percent':
        return Number(val).toFixed(1) + '%';
      case 'multiplier':
        return Number(val).toFixed(1) + 'x';
      default:
        if (val >= 1_000_000)
          return (val / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
        if (val >= 1_000) return Number(val).toLocaleString('en-US');
        return String(val);
    }
  }

  _changeClass(change) {
    if (change === null || change === undefined)
      return 'kpi-card__change--flat';
    if (change > 0) return 'kpi-card__change--up';
    if (change < 0) return 'kpi-card__change--down';
    return 'kpi-card__change--flat';
  }

  _formatChange(change) {
    if (change === null || change === undefined) return '—';
    const pct = (change * 100).toFixed(1).replace(/\.0$/, '');
    if (change > 0) return '+' + pct + '%';
    if (change < 0) return pct + '%';
    return '0%';
  }

  _progressPercent() {
    if (!this.target || !this.value) return 0;
    return Math.min(100, Math.round((this.value / this.target) * 100));
  }

  render() {
    if (this.loading) {
      return html`
        <div class="kpi-card__header">
          <span class="kpi-card__label">${this.label}</span>
          <span class="kpi-card__icon">${this.icon}</span>
        </div>
        <div class="kpi-card__value kpi-card__value--loading">
          <span class="kpi-card__skeleton"></span>
        </div>
        <div class="kpi-card__footer">
          <span class="kpi-card__skeleton kpi-card__skeleton--sm"></span>
        </div>
      `;
    }

    const progress = this._progressPercent();

    return html`
      <div class="kpi-card__header">
        <span class="kpi-card__label">${this.label}</span>
        <span class="kpi-card__icon">${this.icon}</span>
      </div>
      <div class="kpi-card__value">${this._formatValue(this.value)}</div>
      <div class="kpi-card__footer">
        <span class="kpi-card__change ${this._changeClass(this.change)}">
          ${this._formatChange(this.change)}
        </span>
        <span class="kpi-card__period">vs last 30 days</span>
      </div>
      ${this.target
        ? html`
            <div class="kpi-card__progress">
              <div class="kpi-card__progress-bar">
                <div
                  class="kpi-card__progress-fill"
                  style="width: ${progress}%"
                ></div>
              </div>
              <span class="kpi-card__progress-label"
                >${progress}% of target</span
              >
            </div>
          `
        : ''}
    `;
  }
}

customElements.define('kpi-card', KpiCard);
