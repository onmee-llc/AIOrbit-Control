---
title: 'Cross-Site Compare — AIOrbit Control'
description: 'Comparative analysis between monitored platforms'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Cross-Site Intelligence</h2>
      <span class="dashboard-overview__section-badge">Powered by Gemini</span>
    </div>
    <div id="cross-site-comparison">
      {# Populated via JS — triggers POST /api/insights/compare #}
      <empty-state message="Click Compare to generate a cross-site analysis"></empty-state>
    </div>
    <div style="margin-top: 1rem; text-align: right;">
      <button class="swot-panel__generate-btn" id="btn-compare">Compare All Sites</button>
    </div>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Metric Comparison</h2>
    </div>
    <div id="comparison-table">
      {# DataTable populated after comparison API response #}
    </div>
  </section>
</div>
