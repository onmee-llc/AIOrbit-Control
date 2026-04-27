---
title: 'TSS Audio — AI Agent View'
description: 'AI agent intelligence and recommendations for tssaudio.vn'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">
        TSSAudio.vn — Agent Intelligence
        <span class="dashboard-overview__section-badge">Powered by Gemini</span>
      </h2>
    </div>
    <div class="site-meta">
      <a href="https://tssaudio.vn" target="_blank" rel="noopener" class="site-meta__link">tssaudio.vn ↗</a>
      <a href="https://analytics.google.com" target="_blank" rel="noopener" class="site-meta__link">Open in GA4 ↗</a>
    </div>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Agent Plan</h2>
    </div>
    <agent-plan-viewer plan-id="tssaudio"></agent-plan-viewer>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">AI Insights</h2>
    </div>
    <div class="insight-grid" id="site-insights-list">
      {# Populated via JS from /api/insights?siteId=tssaudio #}
    </div>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">SWOT Analysis</h2>
    </div>
    <swot-panel site-id="tssaudio"></swot-panel>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Execution History</h2>
    </div>
    <execution-log plan-id="tssaudio" limit="20"></execution-log>
  </section>
</div>
