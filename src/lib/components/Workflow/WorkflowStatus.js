import {html} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <workflow-status> — Displays a GitHub Actions workflow run card.
 *
 * Attributes:
 *   run-name     — Workflow name
 *   run-number   — Run number (#42)
 *   status       — 'completed' | 'in_progress' | 'queued'
 *   conclusion   — 'success' | 'failure' | 'cancelled' | 'skipped' | null
 *   branch       — Branch name
 *   event        — Trigger event (push, schedule, etc.)
 *   created-at   — ISO timestamp
 *   html-url     — Link to GitHub
 */
export class WorkflowStatus extends BaseElement {
  static get properties() {
    return {
      runName: {type: String, attribute: 'run-name'},
      runNumber: {type: Number, attribute: 'run-number'},
      status: {type: String},
      conclusion: {type: String},
      branch: {type: String},
      event: {type: String},
      createdAt: {type: String, attribute: 'created-at'},
      htmlUrl: {type: String, attribute: 'html-url'},
    };
  }

  constructor() {
    super();
    this.runName = '';
    this.runNumber = 0;
    this.status = 'queued';
    this.conclusion = null;
    this.branch = '';
    this.event = '';
    this.createdAt = '';
    this.htmlUrl = '';
  }

  _conclusionClass() {
    const map = {success: 'healthy', failure: 'critical', cancelled: 'warning'};
    return map[this.conclusion] || 'unknown';
  }

  _conclusionIcon() {
    const map = {
      success: '✅',
      failure: '❌',
      cancelled: '⚪',
      skipped: '⏭',
      timed_out: '⏱',
    };
    return map[this.conclusion] || '🔄';
  }

  _formatTime(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  render() {
    return html`
      <div class="workflow-card workflow-card--${this._conclusionClass()}">
        <div class="workflow-card__icon">${this._conclusionIcon()}</div>
        <div class="workflow-card__info">
          <div class="workflow-card__title">
            ${this.runName}
            <span class="workflow-card__number">#${this.runNumber}</span>
          </div>
          <div class="workflow-card__meta">
            <span class="workflow-card__branch">${this.branch}</span>
            <span class="workflow-card__event">${this.event}</span>
            <span class="workflow-card__time"
              >${this._formatTime(this.createdAt)}</span
            >
          </div>
        </div>
        <div class="workflow-card__status">
          <span
            class="status-indicator status-indicator--${this._conclusionClass()}"
          ></span>
          <span>${this.conclusion || this.status}</span>
        </div>
        ${this.htmlUrl
          ? html`
              <a
                class="workflow-card__link"
                href=${this.htmlUrl}
                target="_blank"
                rel="noopener"
                >↗</a
              >
            `
          : ''}
      </div>
    `;
  }
}

customElements.define('workflow-status', WorkflowStatus);
