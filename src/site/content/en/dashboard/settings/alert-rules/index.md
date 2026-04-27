---
title: 'Alert Rules — Settings — AIOrbit Control'
description: 'Configure alert threshold and anomaly trigger rules'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Alert Rules</h2>
    </div>
    <p style="color: var(--ao-text-muted); font-size: 0.8125rem; margin-bottom: 1rem;">
      Define rules to automatically trigger alerts when metrics cross thresholds.
    </p>

    <div id="alert-rules-list">
      {# Populated via JS from /api/alerts/rules #}
    </div>

    <div class="settings-section" style="margin-top: 1rem;">
      <h3 class="settings-section__title">Add New Rule</h3>
      <div class="settings-field">
        <span class="settings-field__label">Site</span>
        <div class="settings-field__input">
          <select id="rule-site">
            {% for platform in site.platforms %}
            <option value="{{ platform.id }}">{{ platform.name }}</option>
            {% endfor %}
          </select>
        </div>
      </div>
      <div class="settings-field">
        <span class="settings-field__label">Metric</span>
        <div class="settings-field__input">
          <select id="rule-metric">
            <option value="sessions">Sessions</option>
            <option value="revenue">Revenue</option>
            <option value="bounceRate">Bounce Rate</option>
            <option value="conversions">Conversions</option>
            <option value="pageviews">Pageviews</option>
          </select>
        </div>
      </div>
      <div class="settings-field">
        <span class="settings-field__label">Condition</span>
        <div class="settings-field__input" style="display: flex; gap: 0.5rem;">
          <select id="rule-operator" style="flex: 0 0 120px;">
            <option value="lt">Less than</option>
            <option value="gt">Greater than</option>
            <option value="lte">≤</option>
            <option value="gte">≥</option>
          </select>
          <input type="number" id="rule-threshold" placeholder="Threshold value" />
        </div>
      </div>
      <div class="settings-field">
        <span class="settings-field__label">Alert Level</span>
        <div class="settings-field__input">
          <select id="rule-level">
            <option value="info">Info</option>
            <option value="warning" selected>Warning</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>
      <div class="settings-actions">
        <button class="settings-btn settings-btn--primary" id="btn-add-rule">Add Rule</button>
      </div>
    </div>
  </section>
</div>
