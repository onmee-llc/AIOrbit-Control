import {html} from 'lit';
import {BaseStateElement} from '../BaseStateElement';
import {store} from '../../store';

/**
 * <alert-banner> — Displays active alerts with acknowledge/resolve actions.
 *
 * Subscribes to store.alerts and renders a dismissible alert strip
 * at the top of the dashboard.
 */
export class AlertBanner extends BaseStateElement {
  static get properties() {
    return {
      items: {type: Array, state: true},
      loading: {type: Boolean, state: true},
      expanded: {type: Boolean, state: true},
    };
  }

  constructor() {
    super();
    this.items = [];
    this.loading = false;
    this.expanded = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this._fetchAlerts();
  }

  onStateChanged({alerts, alertsLoading}) {
    if (alerts !== undefined) this.items = alerts;
    if (alertsLoading !== undefined) this.loading = alertsLoading;
  }

  async _fetchAlerts() {
    store.setState({alertsLoading: true});
    try {
      const res = await fetch('/api/alerts?status=active&limit=10');
      if (res.ok) {
        const data = await res.json();
        store.setState({alerts: data.alerts || [], alertsLoading: false});
      } else {
        store.setState({alertsLoading: false});
      }
    } catch {
      store.setState({alertsLoading: false});
    }
  }

  async _acknowledge(alertId) {
    try {
      await fetch(`/api/alerts/${alertId}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({status: 'acknowledged'}),
      });
      this.items = this.items.filter((a) => a.id !== alertId);
      store.setState({alerts: this.items});
    } catch {
      // silent
    }
  }

  async _resolve(alertId) {
    try {
      await fetch(`/api/alerts/${alertId}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({status: 'resolved'}),
      });
      this.items = this.items.filter((a) => a.id !== alertId);
      store.setState({alerts: this.items});
    } catch {
      // silent
    }
  }

  _toggleExpand() {
    this.expanded = !this.expanded;
  }

  _handleKeydown(e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this._toggleExpand();
    }
  }

  _levelIcon(level) {
    const icons = {critical: '🔴', warning: '🟡', info: '🔵'};
    return icons[level] || '⚪';
  }

  render() {
    const activeItems = this.items.filter((a) => a.status === 'active');
    if (!activeItems.length) return html``;

    const shown = this.expanded ? activeItems : activeItems.slice(0, 3);

    return html`
      <div class="alert-banner">
        <div
          class="alert-banner__header"
          role="button"
          tabindex="0"
          @click=${this._toggleExpand}
          @keydown=${this._handleKeydown}
        >
          <span class="alert-banner__count"
            >${activeItems.length} active
            alert${activeItems.length > 1 ? 's' : ''}</span
          >
          <span class="alert-banner__toggle">${this.expanded ? '▲' : '▼'}</span>
        </div>
        <div class="alert-banner__list">
          ${shown.map(
            (alert) => html`
              <div
                class="alert-banner__item alert-banner__item--${alert.level}"
              >
                <span class="alert-banner__icon"
                  >${this._levelIcon(alert.level)}</span
                >
                <div class="alert-banner__content">
                  <span class="alert-banner__title">${alert.title}</span>
                  <span class="alert-banner__message">${alert.message}</span>
                </div>
                <div class="alert-banner__actions">
                  <button
                    class="alert-banner__btn alert-banner__btn--ack"
                    @click=${(e) => {
                      e.stopPropagation();
                      this._acknowledge(alert.id);
                    }}
                    title="Acknowledge"
                  >
                    ✓
                  </button>
                  <button
                    class="alert-banner__btn alert-banner__btn--resolve"
                    @click=${(e) => {
                      e.stopPropagation();
                      this._resolve(alert.id);
                    }}
                    title="Resolve"
                  >
                    ✕
                  </button>
                </div>
              </div>
            `,
          )}
        </div>
      </div>
    `;
  }
}

customElements.define('alert-banner', AlertBanner);
