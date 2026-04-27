import {html} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <status-indicator> — A colored dot that reflects health status.
 *
 * Attributes:
 *   status — 'healthy' | 'warning' | 'critical'
 */
export class StatusIndicator extends BaseElement {
  static get properties() {
    return {
      status: {type: String},
    };
  }

  constructor() {
    super();
    this.status = 'healthy';
  }

  render() {
    return html`
      <span
        class="status-indicator status-indicator--${this.status}"
        role="img"
        aria-label="${this.status}"
      ></span>
    `;
  }
}

customElements.define('status-indicator', StatusIndicator);
