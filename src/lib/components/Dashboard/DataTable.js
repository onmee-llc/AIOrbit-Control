import {html, nothing} from 'lit';
import {BaseElement} from '../BaseElement';

/**
 * <data-table> — Sortable data table for dashboard analytics.
 *
 * Attributes:
 *   columns     — JSON string: [{key, label, format?, align?}]
 *   rows        — JSON string: array of row objects
 *   sortable    — Enable column sorting (default: true)
 *   empty-msg   — Message when no rows
 */
export class DataTable extends BaseElement {
  static get properties() {
    return {
      columns: {type: Array},
      rows: {type: Array},
      sortable: {type: Boolean},
      emptyMsg: {type: String, attribute: 'empty-msg'},
      _sortKey: {type: String, state: true},
      _sortDir: {type: String, state: true},
    };
  }

  constructor() {
    super();
    this.columns = [];
    this.rows = [];
    this.sortable = true;
    this.emptyMsg = 'No data available';
    this._sortKey = '';
    this._sortDir = 'desc';
  }

  _toggleSort(key) {
    if (!this.sortable) return;
    if (this._sortKey === key) {
      this._sortDir = this._sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this._sortKey = key;
      this._sortDir = 'desc';
    }
  }

  get _sortedRows() {
    if (!this._sortKey || !this.sortable) return this.rows;

    return [...this.rows].sort((a, b) => {
      const va = a[this._sortKey];
      const vb = b[this._sortKey];

      if (typeof va === 'number' && typeof vb === 'number') {
        return this._sortDir === 'asc' ? va - vb : vb - va;
      }

      const sa = String(va ?? '');
      const sb = String(vb ?? '');
      return this._sortDir === 'asc'
        ? sa.localeCompare(sb)
        : sb.localeCompare(sa);
    });
  }

  _formatCell(value, format) {
    if (value === null || value === undefined) return '—';
    switch (format) {
      case 'number':
        return Number(value).toLocaleString();
      case 'currency':
        return (
          '$' +
          Number(value).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        );
      case 'percent':
        return (Number(value) * 100).toFixed(1) + '%';
      case 'change': {
        const v = Number(value);
        const sign = v >= 0 ? '+' : '';
        return `${sign}${(v * 100).toFixed(1)}%`;
      }
      default:
        return String(value);
    }
  }

  render() {
    if (!this.rows || this.rows.length === 0) {
      return html`<empty-state message=${this.emptyMsg}></empty-state>`;
    }

    const sorted = this._sortedRows;

    return html`
      <div class="data-table__wrap">
        <table class="data-table">
          <thead>
            <tr>
              ${this.columns.map(
                (col) => html`
                  <th
                    class="data-table__th ${col.align === 'right'
                      ? 'data-table__th--right'
                      : ''} ${this.sortable ? 'data-table__th--sortable' : ''}"
                    @click=${() => this._toggleSort(col.key)}
                  >
                    ${col.label}
                    ${this._sortKey === col.key
                      ? html`
                          <span class="data-table__sort-icon"
                            >${this._sortDir === 'asc' ? '↑' : '↓'}</span
                          >
                        `
                      : nothing}
                  </th>
                `,
              )}
            </tr>
          </thead>
          <tbody>
            ${sorted.map(
              (row) => html`
                <tr class="data-table__row">
                  ${this.columns.map(
                    (col) => html`
                      <td
                        class="data-table__td ${col.align === 'right'
                          ? 'data-table__td--right'
                          : ''}"
                      >
                        ${this._formatCell(row[col.key], col.format)}
                      </td>
                    `,
                  )}
                </tr>
              `,
            )}
          </tbody>
        </table>
      </div>
    `;
  }
}

customElements.define('data-table', DataTable);
