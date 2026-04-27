import {html} from 'lit';
import {BaseStateElement} from '../BaseStateElement';
import {store} from '../../store';

/**
 * <date-range-picker> — Date range selector for dashboard analytics.
 *
 * Provides preset options (7d, 30d, 90d) and custom range inputs.
 * Updates the store's dateRange state.
 */
export class DateRangePicker extends BaseStateElement {
  static get properties() {
    return {
      preset: {type: String, state: true},
      customStart: {type: String, state: true},
      customEnd: {type: String, state: true},
      showCustom: {type: Boolean, state: true},
    };
  }

  constructor() {
    super();
    this.preset = 'last30days';
    this.customStart = '';
    this.customEnd = '';
    this.showCustom = false;
  }

  onStateChanged({dateRange}) {
    if (dateRange) {
      this.preset = dateRange.preset || 'last30days';
      if (dateRange.start) this.customStart = dateRange.start;
      if (dateRange.end) this.customEnd = dateRange.end;
    }
  }

  _selectPreset(preset) {
    this.preset = preset;
    this.showCustom = preset === 'custom';

    if (preset !== 'custom') {
      store.setState({dateRange: {start: null, end: null, preset}});
      this.dispatchEvent(
        new CustomEvent('date-range-changed', {
          bubbles: true,
          detail: {preset},
        }),
      );
    }
  }

  _applyCustomRange() {
    if (!this.customStart || !this.customEnd) return;

    store.setState({
      dateRange: {
        start: this.customStart,
        end: this.customEnd,
        preset: 'custom',
      },
    });
    this.dispatchEvent(
      new CustomEvent('date-range-changed', {
        bubbles: true,
        detail: {
          start: this.customStart,
          end: this.customEnd,
          preset: 'custom',
        },
      }),
    );
  }

  render() {
    const presets = [
      {id: 'last7days', label: '7D'},
      {id: 'last30days', label: '30D'},
      {id: 'last90days', label: '90D'},
      {id: 'custom', label: 'Custom'},
    ];

    return html`
      <div class="date-range-picker">
        <div class="date-range-picker__presets">
          ${presets.map(
            (p) => html`
              <button
                class="date-range-picker__btn ${this.preset === p.id
                  ? 'is-active'
                  : ''}"
                @click=${() => this._selectPreset(p.id)}
              >
                ${p.label}
              </button>
            `,
          )}
        </div>
        ${this.showCustom
          ? html`
              <div class="date-range-picker__custom">
                <input
                  type="date"
                  class="date-range-picker__input"
                  .value=${this.customStart}
                  @change=${(e) => (this.customStart = e.target.value)}
                />
                <span class="date-range-picker__separator">→</span>
                <input
                  type="date"
                  class="date-range-picker__input"
                  .value=${this.customEnd}
                  @change=${(e) => (this.customEnd = e.target.value)}
                />
                <button
                  class="date-range-picker__apply"
                  @click=${this._applyCustomRange}
                >
                  Apply
                </button>
              </div>
            `
          : ''}
      </div>
    `;
  }
}

customElements.define('date-range-picker', DateRangePicker);
