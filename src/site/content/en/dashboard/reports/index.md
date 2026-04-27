---
title: 'Reports — AIOrbit Control'
description: 'Automated reports and real-time alert management'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Active Alerts</h2>
    </div>
    <alert-banner></alert-banner>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Reports</h2>
    </div>
    <div class="dashboard-overview__toolbar" style="margin-bottom: 1rem;">
      <select id="report-site-select" class="dashboard-overview__selector">
        {% for platform in site.platforms %}
        <option value="{{ platform.id }}">{{ platform.name }}</option>
        {% endfor %}
      </select>
      <button class="settings-btn settings-btn--primary" id="btn-generate-report">Generate Monthly Report</button>
    </div>
    <div id="reports-list">
      {# Populated via JS #}
    </div>
  </section>
</div>
