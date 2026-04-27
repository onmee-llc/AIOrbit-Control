---
title: 'AI Agents — AIOrbit Control'
description: 'Manage AI Agent plans, view execution logs and version history'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">AI Agent Plans</h2>
    </div>
    <div class="agent-plan-grid" id="agent-plan-list">
      {% for platform in site.platforms %}
      <agent-plan-viewer plan-id="{{ platform.id }}"></agent-plan-viewer>
      {% endfor %}
    </div>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Recent Execution Logs</h2>
    </div>
    <execution-log limit="30"></execution-log>
  </section>
</div>
