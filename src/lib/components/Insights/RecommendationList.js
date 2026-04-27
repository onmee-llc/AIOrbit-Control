import {html} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <recommendation-list> — Displays aggregated action recommendations from insights.
 *
 * Attributes:
 *   site-id  — Filter recommendations by site (optional)
 *   limit    — Max items to display
 */
export class RecommendationList extends BaseElement {
  static get properties() {
    return {
      siteId: {type: String, attribute: 'site-id'},
      limit: {type: Number},
      items: {type: Array, state: true},
      loading: {type: Boolean, state: true},
    };
  }

  constructor() {
    super();
    this.siteId = '';
    this.limit = 15;
    this.items = [];
    this.loading = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this._fetchRecommendations();
  }

  async _fetchRecommendations() {
    this.loading = true;
    try {
      const qs = this.siteId
        ? `?siteId=${this.siteId}&limit=${this.limit}`
        : `?limit=${this.limit}`;
      const res = await fetch(`/api/insights${qs}`);
      if (res.ok) {
        const data = await res.json();
        // Flatten action items from all insights
        const recs = [];
        for (const insight of data.insights || []) {
          for (const action of insight.actionItems || []) {
            recs.push({
              action,
              source: insight.title,
              type: insight.type,
              severity: insight.severity,
              score: insight.score,
            });
          }
        }
        // Sort by score descending
        recs.sort((a, b) => b.score - a.score);
        this.items = recs.slice(0, this.limit);
      }
    } catch {
      this.items = [];
    }
    this.loading = false;
  }

  _severityIcon(severity) {
    const icons = {critical: '🔴', warning: '🟡', info: '🟢'};
    return icons[severity] || '⚪';
  }

  render() {
    if (this.loading) {
      return html`<loading-skeleton height="200"></loading-skeleton>`;
    }

    if (!this.items.length) {
      return html`<empty-state
        message="No recommendations yet — trigger an AI analysis first"
      ></empty-state>`;
    }

    return html`
      <div class="recommendation-list">
        ${this.items.map(
          (rec, i) => html`
            <div class="recommendation-list__item">
              <span class="recommendation-list__num">${i + 1}</span>
              <span class="recommendation-list__severity"
                >${this._severityIcon(rec.severity)}</span
              >
              <div class="recommendation-list__content">
                <p class="recommendation-list__action">${rec.action}</p>
                <span class="recommendation-list__source"
                  >From: ${rec.source}</span
                >
              </div>
              <span class="recommendation-list__score">${rec.score}</span>
            </div>
          `,
        )}
      </div>
    `;
  }
}

customElements.define('recommendation-list', RecommendationList);
