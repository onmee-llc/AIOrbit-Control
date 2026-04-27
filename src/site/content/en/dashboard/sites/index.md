---
title: 'Platforms — AIOrbit Control'
description: 'AI agent overview per managed platform'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Managed Platforms</h2>
    </div>
    <p class="dashboard-overview__desc">Each platform has a dedicated AI agent managing SEO, content, and marketing strategy. Click to view agent intelligence, SWOT analysis, and execution history.</p>
    <div class="site-health-grid">
      {% for platform in site.platforms %}
      <a href="/dashboard/sites/{{ platform.id }}/" class="site-health-card" style="text-decoration:none">
        <div class="site-health-card__icon">
          <span style="font-size:1.5rem">🤖</span>
        </div>
        <div class="site-health-card__info">
          <div class="site-health-card__name">{{ platform.name }}</div>
          <div class="site-health-card__url">{{ platform.url }}</div>
        </div>
        <div class="site-health-card__status">
          <span class="status-indicator status-indicator--healthy"></span>
          <span class="status-indicator__label">Agent Active</span>
        </div>
      </a>
      {% endfor %}
    </div>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">External Analytics</h2>
    </div>
    <p class="dashboard-overview__desc">For raw metrics (sessions, revenue, bounce rate), use GA4 directly — it's more accurate and real-time.</p>
    <div class="settings-card-grid">
      <div class="settings-card">
        <h3 class="settings-card__title">Google Analytics 4</h3>
        <p class="settings-card__desc">Traffic, revenue, conversions, audience data</p>
        <a href="https://analytics.google.com" target="_blank" rel="noopener" class="settings-btn settings-btn--primary">Open GA4 ↗</a>
      </div>
      <div class="settings-card">
        <h3 class="settings-card__title">Pinterest Analytics</h3>
        <p class="settings-card__desc">Pin performance, impressions, saves, clicks</p>
        <a href="https://analytics.pinterest.com" target="_blank" rel="noopener" class="settings-btn settings-btn--primary">Open Pinterest ↗</a>
      </div>
      <div class="settings-card">
        <h3 class="settings-card__title">Google Search Console</h3>
        <p class="settings-card__desc">Search performance, indexing, core web vitals</p>
        <a href="https://search.google.com/search-console" target="_blank" rel="noopener" class="settings-btn settings-btn--primary">Open GSC ↗</a>
      </div>
    </div>
  </section>
</div>
