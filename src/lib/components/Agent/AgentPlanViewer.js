import {html, nothing} from 'lit';
import {BaseStateElement} from '../BaseStateElement';

/**
 * <agent-plan-viewer> — Displays a single agent plan with status,
 * keywords, target metrics, schedule, and action buttons.
 *
 * Attributes:
 *   plan-id  — Firestore document ID
 */
export class AgentPlanViewer extends BaseStateElement {
  static get properties() {
    return {
      planId: {type: String, attribute: 'plan-id'},
      plan: {type: Object, state: true},
      loading: {type: Boolean, state: true},
      error: {type: String, state: true},
    };
  }

  constructor() {
    super();
    this.planId = '';
    this.plan = null;
    this.loading = true;
    this.error = '';
  }

  onStateChanged({agentPlans}) {
    if (agentPlans && this.planId && agentPlans[this.planId]) {
      this.plan = agentPlans[this.planId];
      this.loading = false;
    }
  }

  firstUpdated() {
    if (!this.plan) this._fetchPlan();
  }

  async _fetchPlan() {
    if (!this.planId) return;
    this.loading = true;
    try {
      const res = await fetch(`/api/agents/${this.planId}`);
      if (!res.ok) throw new Error(`${res.status}`);
      this.plan = await res.json();
      this.loading = false;
    } catch (err) {
      this.error = 'Failed to load plan';
      this.loading = false;
    }
  }

  _statusBadgeClass(status) {
    const map = {
      active: 'healthy',
      paused: 'warning',
      draft: 'unknown',
      archived: 'critical',
    };
    return map[status] || 'unknown';
  }

  _toggleStatus() {
    if (!this.plan) return;
    const next = this.plan.status === 'active' ? 'paused' : 'active';
    this.dispatchEvent(
      new CustomEvent('plan-status-change', {
        bubbles: true,
        detail: {planId: this.planId, status: next},
      }),
    );
  }

  render() {
    if (this.loading) {
      return html`<loading-skeleton
        width="100%"
        height="200px"
      ></loading-skeleton>`;
    }
    if (this.error || !this.plan) {
      return html`<empty-state
        message=${this.error || 'Plan not found'}
      ></empty-state>`;
    }

    const p = this.plan;
    return html`
      <div class="agent-plan">
        <div class="agent-plan__header">
          <div class="agent-plan__title-group">
            <h3 class="agent-plan__name">${p.name}</h3>
            <span class="agent-plan__version">v${p.version}</span>
            <span
              class="status-indicator status-indicator--${this._statusBadgeClass(
                p.status,
              )}"
            ></span>
            <span class="agent-plan__status">${p.status}</span>
          </div>
          <div class="agent-plan__actions">
            <button class="agent-plan__btn" @click=${this._toggleStatus}>
              ${p.status === 'active' ? '⏸ Pause' : '▶ Activate'}
            </button>
          </div>
        </div>

        ${p.description
          ? html` <p class="agent-plan__description">${p.description}</p> `
          : nothing}
        ${p.keywords?.length
          ? html`
              <div class="agent-plan__keywords">
                ${p.keywords.map(
                  (kw) => html`
                    <span class="agent-plan__keyword">${kw}</span>
                  `,
                )}
              </div>
            `
          : nothing}
        ${p.targetMetrics?.length
          ? html`
              <div class="agent-plan__metrics">
                <h4 class="agent-plan__section-title">Target Metrics</h4>
                <div class="agent-plan__metrics-grid">
                  ${p.targetMetrics.map(
                    (m) => html`
                      <div class="agent-plan__metric">
                        <span class="agent-plan__metric-label"
                          >${m.metric}</span
                        >
                        <span class="agent-plan__metric-value">
                          ${Number(m.current).toLocaleString()} /
                          ${Number(m.target).toLocaleString()}
                        </span>
                        <div class="agent-plan__metric-bar">
                          <div
                            class="agent-plan__metric-fill"
                            style="width: ${Math.min(
                              100,
                              (m.current / m.target) * 100,
                            )}%"
                          ></div>
                        </div>
                      </div>
                    `,
                  )}
                </div>
              </div>
            `
          : nothing}
        ${p.schedule
          ? html`
              <div class="agent-plan__schedule">
                <h4 class="agent-plan__section-title">Schedule</h4>
                <div class="agent-plan__schedule-info">
                  <span
                    >Frequency: <strong>${p.schedule.frequency}</strong></span
                  >
                  ${p.schedule.lastRun
                    ? html` <span>Last run: ${p.schedule.lastRun}</span> `
                    : nothing}
                  ${p.schedule.nextRun
                    ? html` <span>Next run: ${p.schedule.nextRun}</span> `
                    : nothing}
                </div>
              </div>
            `
          : nothing}
      </div>
    `;
  }
}

customElements.define('agent-plan-viewer', AgentPlanViewer);
