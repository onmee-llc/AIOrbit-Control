import {html} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <progress-bar> — Horizontal progress bar for KPI goal tracking.
 *
 * Attributes:
 *   label     — Goal label
 *   value     — Current value
 *   target    — Target value
 *   format    — number | currency | percent
 *   status    — on_track | at_risk | behind | exceeded
 */
export class ProgressBar extends BaseElement {
  static get properties() {
    return {
      label: {type: String},
      value: {type: Number},
      target: {type: Number},
      format: {type: String},
      status: {type: String},
      metric: {type: String},
    };
  }

  constructor() {
    super();
    this.label = '';
    this.value = 0;
    this.target = 100;
    this.format = 'number';
    this.status = 'behind';
    this.metric = '';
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
    const pct = Math.round(this._progress * 100);

    return html`
      <div class="progress-bar progress-bar--${this._statusClass}">
        <div class="progress-bar__header">
          <span class="progress-bar__label">${this.label}</span>
          <span class="progress-bar__values"
            >${this._formattedValue} / ${this._formattedTarget}</span
          >
        </div>
        <div class="progress-bar__track">
          <div class="progress-bar__fill" style="width: ${pct}%"></div>
        </div>
        <div class="progress-bar__footer">
          <span
            class="progress-bar__status progress-bar__status--${this
              ._statusClass}"
            >${this.status.replace('_', ' ')}</span
          >
          <span class="progress-bar__pct">${pct}%</span>
        </div>
      </div>
    `;
  }
}

customElements.define('progress-bar', ProgressBar);
