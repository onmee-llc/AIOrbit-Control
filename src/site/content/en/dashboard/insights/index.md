---
title: 'AI Insights — AIOrbit Control'
description: 'AI-powered performance analysis and recommendations'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Performance Insights</h2>
      <span class="dashboard-overview__section-badge">Powered by Gemini</span>
    </div>
    <div class="insight-grid" id="insights-list">
      {# Populated via JS from /api/insights #}
    </div>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">SWOT Analysis</h2>
    </div>
    <div id="swot-panels">
      {% for platform in site.platforms %}
      <h3 style="color: var(--ao-text-secondary); margin: 1rem 0 0.5rem;">{{ platform.name }}</h3>
      <swot-panel site-id="{{ platform.id }}"></swot-panel>
      {% endfor %}
    </div>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Action Recommendations</h2>
    </div>
    <recommendation-list></recommendation-list>
  </section>
</div>
