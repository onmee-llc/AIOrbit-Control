import {html} from 'lit';
import {BaseStateElement} from '../BaseStateElement';

/**
 * <site-health-card> — Displays health status for a monitored platform.
 *
 * Attributes:
 *   site-id  — Platform identifier (gearpickle, tssaudio, onmee)
 *   name     — Display name
 *   url      — Platform URL
 */
export class SiteHealthCard extends BaseStateElement {
  static get properties() {
    return {
      siteId: {type: String, attribute: 'site-id'},
      name: {type: String},
      url: {type: String},
      status: {type: String, state: true},
      lastChecked: {type: String, state: true},
      uptime: {type: Number, state: true},
    };
  }

  constructor() {
    super();
    this.siteId = '';
    this.name = '';
    this.url = '';
    this.status = 'healthy';
    this.lastChecked = null;
    this.uptime = null;
  }

  onStateChanged({siteHealthMap}) {
    if (siteHealthMap && this.siteId && siteHealthMap[this.siteId]) {
      const h = siteHealthMap[this.siteId];
      if (typeof h === 'string') {
        this.status = h;
      } else {
        this.status = h.status || 'healthy';
        this.lastChecked = h.lastChecked || null;
        this.uptime = h.uptime ?? null;
      }
    }
  }

  _statusLabel(status) {
    switch (status) {
      case 'healthy':
        return 'Healthy';
      case 'warning':
        return 'Degraded';
      case 'critical':
        return 'Down';
      default:
        return 'Unknown';
    }
  }

  render() {
    return html`
      <div class="site-health-card__icon">
        <span class="site-health-card__globe">🌐</span>
      </div>
      <div class="site-health-card__info">
        <div class="site-health-card__name">${this.name}</div>
        <a
          href="${this.url}"
          class="site-health-card__url"
          target="_blank"
          rel="noopener"
          >${this.url}</a
        >
        ${this.uptime !== null && this.uptime !== undefined
          ? html`
              <span class="site-health-card__uptime"
                >${this.uptime}% uptime</span
              >
            `
          : ''}
      </div>
      <div class="site-health-card__status">
        <status-indicator status="${this.status}"></status-indicator>
        <span class="status-indicator__label"
          >${this._statusLabel(this.status)}</span
        >
      </div>
      ${this.lastChecked
        ? html`
            <div class="site-health-card__checked">
              <span class="site-health-card__checked-label"
                >Last check: ${this.lastChecked}</span
              >
            </div>
          `
        : ''}
    `;
  }
}

customElements.define('site-health-card', SiteHealthCard);
