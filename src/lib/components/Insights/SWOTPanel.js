import {html} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <swot-panel> — Displays a SWOT analysis grid.
 *
 * Attributes:
 *   site-id    — Site identifier
 *   data       — JSON stringified SWOTAnalysis object
 *   loading    — Boolean loading state
 */
export class SWOTPanel extends BaseElement {
  static get properties() {
    return {
      siteId: {type: String, attribute: 'site-id'},
      data: {type: String},
      loading: {type: Boolean},
    };
  }

  constructor() {
    super();
    this.siteId = '';
    this.data = '{}';
    this.loading = false;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.siteId && this.data === '{}') {
      this._fetchSWOT();
    }
  }

  async _fetchSWOT() {
    this.loading = true;
    try {
      const res = await fetch(`/api/insights/swot/${this.siteId}`);
      if (res.ok) {
        const swot = await res.json();
        this.data = JSON.stringify(swot);
      }
    } catch {
      // API unavailable — keep empty
    }
    this.loading = false;
  }

  async _regenerate() {
    this.loading = true;
    const today = new Date();
    const endDate = today.toISOString().split('T')[0];
    const start = new Date(today);
    start.setDate(start.getDate() - 30);
    const startDate = start.toISOString().split('T')[0];

    try {
      const res = await fetch(`/api/insights/swot/${this.siteId}`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({startDate, endDate}),
      });
      if (res.ok) {
        const swot = await res.json();
        this.data = JSON.stringify(swot);
      }
    } catch {
      // silent
    }
    this.loading = false;
  }

  get _swot() {
    try {
      return JSON.parse(this.data);
    } catch {
      return {};
    }
  }

  _renderQuadrant(label, icon, items, cls) {
    return html`
      <div class="swot-panel__quadrant swot-panel__quadrant--${cls}">
        <h3 class="swot-panel__quadrant-title">${icon} ${label}</h3>
        ${(items || []).length
          ? html`
              <ul class="swot-panel__list">
                ${items.map(
                  (i) => html`
                    <li class="swot-panel__item">
                      <strong>${i.title}</strong>
                      <span
                        class="swot-panel__impact swot-panel__impact--${i.impact}"
                        >${i.impact}</span
                      >
                      <p>${i.description}</p>
                    </li>
                  `,
                )}
              </ul>
            `
          : html`<p class="swot-panel__empty">No data</p>`}
      </div>
    `;
  }

  render() {
    if (this.loading) {
      return html`<loading-skeleton height="300"></loading-skeleton>`;
    }

    const swot = this._swot;
    const hasData =
      swot.strengths || swot.weaknesses || swot.opportunities || swot.threats;

    if (!hasData) {
      return html`
        <div class="swot-panel swot-panel--empty">
          <empty-state message="No SWOT analysis available"></empty-state>
          ${this.siteId
            ? html`
                <button
                  class="swot-panel__generate-btn"
                  @click=${this._regenerate}
                >
                  Generate SWOT Analysis
                </button>
              `
            : ''}
        </div>
      `;
    }

    return html`
      <div class="swot-panel">
        <div class="swot-panel__grid">
          ${this._renderQuadrant(
            'Strengths',
            '💪',
            swot.strengths,
            'strengths',
          )}
          ${this._renderQuadrant(
            'Weaknesses',
            '⚡',
            swot.weaknesses,
            'weaknesses',
          )}
          ${this._renderQuadrant(
            'Opportunities',
            '🚀',
            swot.opportunities,
            'opportunities',
          )}
          ${this._renderQuadrant('Threats', '🛡️', swot.threats, 'threats')}
        </div>
        ${swot.generatedAt
          ? html`
              <div class="swot-panel__footer">
                <button
                  class="swot-panel__generate-btn"
                  @click=${this._regenerate}
                >
                  Regenerate
                </button>
              </div>
            `
          : ''}
      </div>
    `;
  }
}

customElements.define('swot-panel', SWOTPanel);
