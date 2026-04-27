import {html} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <loading-skeleton> — Placeholder pulse animation while data loads.
 *
 * Attributes:
 *   width  — CSS width (default: '100%')
 *   height — CSS height (default: '1rem')
 *   radius — Border radius (default: '4px')
 */
export class LoadingSkeleton extends BaseElement {
  static get properties() {
    return {
      width: {type: String},
      height: {type: String},
      radius: {type: String},
    };
  }

  constructor() {
    super();
    this.width = '100%';
    this.height = '1rem';
    this.radius = '4px';
  }

  render() {
    return html`
      <div
        class="loading-skeleton"
        style="width:${this.width};height:${this.height};border-radius:${this
          .radius}"
      ></div>
    `;
  }
}

customElements.define('loading-skeleton', LoadingSkeleton);
