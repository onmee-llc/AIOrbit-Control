/*
 * Copyright 2024 Onmee LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * Map a status string or numeric value to a CSS color token.
 * Returns one of: 'healthy', 'warning', 'critical'.
 * @param {string|number} value
 * @returns {string}
 */
function statusColor(value) {
  if (typeof value === 'string') {
    const v = value.toLowerCase();
    if (v === 'healthy' || v === 'green' || v === 'ok' || v === 'running') {
      return 'healthy';
    }
    if (v === 'warning' || v === 'yellow' || v === 'degraded') {
      return 'warning';
    }
    return 'critical';
  }
  // Numeric: > 80 healthy, 50–80 warning, < 50 critical
  if (typeof value === 'number') {
    if (value >= 80) return 'healthy';
    if (value >= 50) return 'warning';
    return 'critical';
  }
  return 'critical';
}

module.exports = statusColor;
