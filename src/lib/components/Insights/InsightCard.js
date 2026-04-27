import {html} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <insight-card> — Displays a single AI-generated insight.
 *
 * Attributes:
 *   type       — performance | trend | anomaly | opportunity
 *   severity   — info | warning | critical
 *   title      — Insight title
 *   summary    — Short summary
 *   details    — Detailed explanation
 *   score      — Confidence score 0–100
 *   metric     — Related metric name
 *   actions    — JSON stringified action items array
 */
export class InsightCard extends BaseElement {
  static get properties() {
    return {
      type: {type: String},
      severity: {type: String},
      title: {type: String},
      summary: {type: String},
      details: {type: String},
      score: {type: Number},
      metric: {type: String},
      actions: {type: String},
      expanded: {type: Boolean, state: true},
    };
  }

  constructor() {
    super();
    this.type = 'performance';
    this.severity = 'info';
    this.title = '';
    this.summary = '';
    this.details = '';
    this.score = 0;
    this.metric = '';
    this.actions = '[]';
    this.expanded = false;
  }

  get _typeIcon() {
    const icons = {
      performance: '📊',
      trend: '📈',
      anomaly: '⚠️',
      opportunity: '💡',
    };
    return icons[this.type] || '📊';
  }

  get _severityClass() {
    const map = {info: 'healthy', warning: 'warning', critical: 'critical'};
    return map[this.severity] || 'healthy';
  }

  get _actionItems() {
    try {
      return JSON.parse(this.actions);
    } catch {
      return [];
    }
  }

  _toggle() {
    this.expanded = !this.expanded;
  }

  _handleKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this._toggle();
    }
  }

  render() {
    const items = this._actionItems;

    return html`
      <div
        class="insight-card insight-card--${this._severityClass}"
        role="button"
        tabindex="0"
        @click=${this._toggle}
        @keydown=${this._handleKeydown}
      >
        <div class="insight-card__header">
          <span class="insight-card__icon">${this._typeIcon}</span>
          <div class="insight-card__title-group">
            <span class="insight-card__title">${this.title}</span>
            <span class="insight-card__type">${this.type}</span>
          </div>
          <div class="insight-card__score">
            <span class="insight-card__score-value">${this.score}</span>
            <span class="insight-card__score-label">score</span>
          </div>
        </div>
        <p class="insight-card__summary">${this.summary}</p>
        ${this.expanded
          ? html`
              <div class="insight-card__details">
                <p>${this.details}</p>
                ${this.metric
                  ? html`<span class="insight-card__metric"
                      >Metric: ${this.metric}</span
                    >`
                  : ''}
                ${items.length
                  ? html`
                      <ul class="insight-card__actions">
                        ${items.map((a) => html`<li>${a}</li>`)}
                      </ul>
                    `
                  : ''}
              </div>
            `
          : ''}
      </div>
    `;
  }
}

customElements.define('insight-card', InsightCard);
