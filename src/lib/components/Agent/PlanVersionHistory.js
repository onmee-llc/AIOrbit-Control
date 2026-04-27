import {html} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <plan-version-history> — Displays the changelog of an agent plan.
 *
 * Attributes:
 *   plan-id  — Firestore document ID to fetch changelog for
 */
export class PlanVersionHistory extends BaseElement {
  static get properties() {
    return {
      planId: {type: String, attribute: 'plan-id'},
      changelog: {type: Array, state: true},
      loading: {type: Boolean, state: true},
    };
  }

  constructor() {
    super();
    this.planId = '';
    this.changelog = [];
    this.loading = true;
  }

  connectedCallback() {
    super.connectedCallback();
    this._fetchChangelog();
  }

  async _fetchChangelog() {
    if (!this.planId) {
      this.loading = false;
      return;
    }
    this.loading = true;
    try {
      const res = await fetch(`/api/agents/${this.planId}`);
      if (!res.ok) throw new Error(`${res.status}`);
      const plan = await res.json();
      this.changelog = (plan.changelog || []).sort(
        (a, b) => b.version - a.version,
      );
    } catch {
      this.changelog = [];
    }
    this.loading = false;
  }

  render() {
    if (this.loading) {
      return html`<loading-skeleton
        width="100%"
        height="160px"
      ></loading-skeleton>`;
    }
    if (!this.changelog.length) {
      return html`<empty-state message="No version history"></empty-state>`;
    }

    return html`
      <div class="version-history">
        <div class="version-history__timeline">
          ${this.changelog.map(
            (entry) => html`
              <div class="version-history__entry">
                <div class="version-history__marker"></div>
                <div class="version-history__content">
                  <div class="version-history__header">
                    <span class="version-history__version"
                      >v${entry.version}</span
                    >
                    <span class="version-history__date">${entry.date}</span>
                    <span class="version-history__author">${entry.author}</span>
                  </div>
                  <p class="version-history__summary">${entry.summary}</p>
                  ${entry.changes?.length
                    ? html`
                        <ul class="version-history__changes">
                          ${entry.changes.map((c) => html`<li>${c}</li>`)}
                        </ul>
                      `
                    : ''}
                </div>
              </div>
            `,
          )}
        </div>
      </div>
    `;
  }
}

customElements.define('plan-version-history', PlanVersionHistory);
