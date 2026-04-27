import {html} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <empty-state> — Shown when a section has no data.
 *
 * Attributes:
 *   icon    — Emoji or icon string
 *   message — Text to display
 */
export class EmptyState extends BaseElement {
  static get properties() {
    return {
      icon: {type: String},
      message: {type: String},
    };
  }

  constructor() {
    super();
    this.icon = '📭';
    this.message = 'No data available';
  }

  render() {
    return html`
      <div class="empty-state">
        <span class="empty-state__icon">${this.icon}</span>
        <p class="empty-state__message">${this.message}</p>
      </div>
    `;
  }
}

customElements.define('empty-state', EmptyState);
