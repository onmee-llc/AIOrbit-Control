import {html, svg} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <gauge-chart> — Circular gauge showing goal progress.
 *
 * Attributes:
 *   label     — Goal label
 *   value     — Current value
 *   target    — Target value
 *   format    — number | currency | percent
 *   status    — on_track | at_risk | behind | exceeded
 */
export class GaugeChart extends BaseElement {
  static get properties() {
    return {
      label: {type: String},
      value: {type: Number},
      target: {type: Number},
      format: {type: String},
      status: {type: String},
    };
  }

  constructor() {
    super();
    this.label = '';
    this.value = 0;
    this.target = 100;
    this.format = 'number';
    this.status = 'behind';
  }

  get _progress() {
    if (!this.target) return 0;
    return Math.min(1, this.value / this.target);
  }

  get _statusClass() {
    const map = {
      on_track: 'healthy',
      at_risk: 'warning',
      behind: 'critical',
      exceeded: 'healthy',
    };
    return map[this.status] || 'healthy';
  }

  get _formattedValue() {
    if (this.format === 'currency') return `$${this.value.toLocaleString()}`;
    if (this.format === 'percent') return `${(this.value * 100).toFixed(1)}%`;
    return this.value.toLocaleString();
  }

  get _formattedTarget() {
    if (this.format === 'currency') return `$${this.target.toLocaleString()}`;
    if (this.format === 'percent') return `${(this.target * 100).toFixed(1)}%`;
    return this.target.toLocaleString();
  }

  render() {
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - this._progress);
    const pct = Math.round(this._progress * 100);

    return html`
      <div class="gauge-chart gauge-chart--${this._statusClass}">
        <div class="gauge-chart__ring">
          ${svg`
            <svg viewBox="0 0 120 120" class="gauge-chart__svg">
              <circle cx="60" cy="60" r="${radius}"
                fill="none" stroke="var(--ao-border)" stroke-width="8" />
              <circle cx="60" cy="60" r="${radius}"
                fill="none"
                stroke="currentColor"
                stroke-width="8"
                stroke-linecap="round"
                stroke-dasharray="${circumference}"
                stroke-dashoffset="${dashOffset}"
                transform="rotate(-90 60 60)" />
            </svg>
          `}
          <div class="gauge-chart__center">
            <span class="gauge-chart__pct">${pct}%</span>
          </div>
        </div>
        <div class="gauge-chart__info">
          <span class="gauge-chart__label">${this.label}</span>
          <span class="gauge-chart__values"
            >${this._formattedValue} / ${this._formattedTarget}</span
          >
          <span
            class="gauge-chart__status gauge-chart__status--${this
              ._statusClass}"
            >${this.status.replace('_', ' ')}</span
          >
        </div>
      </div>
    `;
  }
}

customElements.define('gauge-chart', GaugeChart);
