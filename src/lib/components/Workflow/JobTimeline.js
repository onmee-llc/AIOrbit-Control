import {html} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <job-timeline> — Shows a visual timeline of workflow jobs and steps.
 *
 * Properties:
 *   jobs — Array of {name, status, conclusion, startedAt, completedAt, steps[]}
 */
export class JobTimeline extends BaseElement {
  static get properties() {
    return {
      jobs: {type: Array},
    };
  }

  constructor() {
    super();
    this.jobs = [];
  }

  _conclusionClass(conclusion) {
    const map = {success: 'healthy', failure: 'critical', cancelled: 'warning'};
    return map[conclusion] || 'unknown';
  }

  _conclusionIcon(conclusion) {
    const map = {success: '✅', failure: '❌', cancelled: '⚪', skipped: '⏭'};
    return map[conclusion] || '🔄';
  }

  _formatDuration(start, end) {
    if (!start || !end) return '—';
    const ms = new Date(end).getTime() - new Date(start).getTime();
    if (ms < 1000) return `${ms}ms`;
    const sec = Math.round(ms / 1000);
    if (sec < 60) return `${sec}s`;
    return `${Math.floor(sec / 60)}m ${sec % 60}s`;
  }

  render() {
    if (!this.jobs?.length) {
      return html`<empty-state message="No job data available"></empty-state>`;
    }

    return html`
      <div class="job-timeline">
        ${this.jobs.map(
          (job) => html`
            <div
              class="job-timeline__job job-timeline__job--${this._conclusionClass(
                job.conclusion,
              )}"
            >
              <div class="job-timeline__job-header">
                <span class="job-timeline__job-icon"
                  >${this._conclusionIcon(job.conclusion)}</span
                >
                <span class="job-timeline__job-name">${job.name}</span>
                <span class="job-timeline__job-duration">
                  ${this._formatDuration(job.startedAt, job.completedAt)}
                </span>
              </div>
              ${job.steps?.length
                ? html`
                    <div class="job-timeline__steps">
                      ${job.steps.map(
                        (step) => html`
                          <div
                            class="job-timeline__step job-timeline__step--${this._conclusionClass(
                              step.conclusion,
                            )}"
                          >
                            <span class="job-timeline__step-num"
                              >${step.number}</span
                            >
                            <span class="job-timeline__step-icon"
                              >${this._conclusionIcon(step.conclusion)}</span
                            >
                            <span class="job-timeline__step-name"
                              >${step.name}</span
                            >
                            <span class="job-timeline__step-duration">
                              ${this._formatDuration(
                                step.startedAt,
                                step.completedAt,
                              )}
                            </span>
                          </div>
                        `,
                      )}
                    </div>
                  `
                : ''}
            </div>
          `,
        )}
      </div>
    `;
  }
}

customElements.define('job-timeline', JobTimeline);
