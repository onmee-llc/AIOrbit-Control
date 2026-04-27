---
title: 'GearPickle — AI Agent View'
description: 'AI agent intelligence and recommendations for gearpickle.com'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">
        GearPickle.com — Agent Intelligence
        <span class="dashboard-overview__section-badge">Powered by Gemini</span>
      </h2>
    </div>
    <div class="site-meta">
      <a href="https://gearpickle.com" target="_blank" rel="noopener" class="site-meta__link">gearpickle.com ↗</a>
      <a href="https://analytics.google.com" target="_blank" rel="noopener" class="site-meta__link">Open in GA4 ↗</a>
    </div>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Agent Plan</h2>
    </div>
    <agent-plan-viewer plan-id="gearpickle"></agent-plan-viewer>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">AI Insights</h2>
    </div>
    <div class="insight-grid" id="site-insights-list">
      {# Populated via JS from /api/insights?siteId=gearpickle #}
    </div>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">SWOT Analysis</h2>
    </div>
    <swot-panel site-id="gearpickle"></swot-panel>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Execution History</h2>
    </div>
    <execution-log plan-id="gearpickle" limit="20"></execution-log>
  </section>
</div>
