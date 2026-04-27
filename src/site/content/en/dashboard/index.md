---
title: 'AI Command Center — AIOrbit Control'
description: 'AI Agent intelligence hub — insights, actions, and orchestration'
---

<div class="dashboard-overview">

  {# Section: Active Alerts #}
  <section class="dashboard-overview__section" id="alerts">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Active Alerts</h2>
    </div>
    <alert-banner></alert-banner>
  </section>

  {# Section: AI Agent Status #}
  <section class="dashboard-overview__section" id="agent-status">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">
        Agent Status
        <span class="dashboard-overview__section-badge">Live</span>
      </h2>
    </div>
    <div class="agent-plan-grid" id="agent-status-grid">
      {% for platform in site.platforms %}
      <agent-plan-viewer plan-id="{{ platform.id }}"></agent-plan-viewer>
      {% endfor %}
    </div>
  </section>

  {# Section: Top Insights from Gemini #}
  <section class="dashboard-overview__section" id="top-insights">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">
        Top Insights
        <span class="dashboard-overview__section-badge">Powered by Gemini</span>
      </h2>
      <a href="/dashboard/insights/" class="dashboard-overview__section-link">View all →</a>
    </div>
    <div class="insight-grid" id="top-insights-list">
      {# Top 3 insights populated via JS from /api/insights?limit=3 #}
    </div>
  </section>

  {# Section: Action Recommendations #}
  <section class="dashboard-overview__section" id="recommendations">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Recommended Actions</h2>
    </div>
    <recommendation-list limit="5"></recommendation-list>
  </section>

  {# Section: Goal Progress #}
  <section class="dashboard-overview__section" id="goal-progress">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Goal Progress</h2>
      <a href="/dashboard/goals/" class="dashboard-overview__section-link">Manage goals →</a>
    </div>
    <div class="gauge-grid" id="overview-goals">
      {# Top goal gauges populated via JS from /api/goals #}
    </div>
  </section>

  {# Section: Recent Agent Activity #}
  <section class="dashboard-overview__section" id="recent-activity">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Recent Agent Activity</h2>
      <a href="/dashboard/agents/" class="dashboard-overview__section-link">View all →</a>
    </div>
    <execution-log limit="10"></execution-log>
  </section>

</div>
