import {html} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <execution-log> — Displays a list of agent execution log entries.
 *
 * Attributes:
 *   plan-id  — Filter logs by plan ID
 *   limit    — Max entries to show (default 20)
 */
export class ExecutionLog extends BaseElement {
  static get properties() {
    return {
      planId: {type: String, attribute: 'plan-id'},
      limit: {type: Number},
      logs: {type: Array, state: true},
      loading: {type: Boolean, state: true},
    };
  }

  constructor() {
    super();
    this.planId = '';
    this.limit = 20;
    this.logs = [];
    this.loading = true;
  }

  connectedCallback() {
    super.connectedCallback();
    this._fetchLogs();
  }

  async _fetchLogs() {
    this.loading = true;
    try {
      const endpoint = this.planId
        ? `/api/agents/${this.planId}/logs?limit=${this.limit}`
        : `/api/agents/logs?limit=${this.limit}`;
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      this.logs = data.logs || [];
    } catch {
      this.logs = [];
    }
    this.loading = false;
  }

  _statusIcon(status) {
    const map = {running: '🔄', success: '✅', failed: '❌', cancelled: '⚪'};
    return map[status] || '❓';
  }

  _formatDuration(ms) {
    if (!ms) return '—';
    if (ms < 1000) return `${ms}ms`;
    const sec = Math.round(ms / 1000);
    if (sec < 60) return `${sec}s`;
    return `${Math.floor(sec / 60)}m ${sec % 60}s`;
  }

  _formatTime(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  render() {
    if (this.loading) {
      return html`<loading-skeleton
        width="100%"
        height="200px"
      ></loading-skeleton>`;
    }
    if (!this.logs.length) {
      return html`<empty-state message="No execution logs yet"></empty-state>`;
    }

    return html`
      <div class="execution-log">
        <div class="execution-log__list">
          ${this.logs.map(
            (log) => html`
              <div
                class="execution-log__entry execution-log__entry--${log.status}"
              >
                <div class="execution-log__icon">
                  ${this._statusIcon(log.status)}
                </div>
                <div class="execution-log__info">
                  <span class="execution-log__time"
                    >${this._formatTime(log.startedAt)}</span
                  >
                  <span class="execution-log__duration"
                    >${this._formatDuration(log.durationMs)}</span
                  >
                </div>
                <div class="execution-log__actions-summary">
                  ${(log.actions || []).length} steps
                </div>
                ${log.error
                  ? html` <div class="execution-log__error">${log.error}</div> `
                  : ''}
                ${log.actions?.length
                  ? html`
                      <details class="execution-log__steps">
                        <summary>View steps</summary>
                        <ol class="execution-log__step-list">
                          ${log.actions.map(
                            (a) => html`
                              <li
                                class="execution-log__step execution-log__step--${a.status}"
                              >
                                <span class="execution-log__step-action"
                                  >${a.action}</span
                                >
                                <span class="execution-log__step-detail"
                                  >${a.detail}</span
                                >
                              </li>
                            `,
                          )}
                        </ol>
                      </details>
                    `
                  : ''}
              </div>
            `,
          )}
        </div>
      </div>
    `;
  }
}

customElements.define('execution-log', ExecutionLog);
