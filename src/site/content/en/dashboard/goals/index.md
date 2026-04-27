---
title: 'Goals — AIOrbit Control'
description: 'Track KPI goals and progress for each platform'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Goal Progress</h2>
    </div>
    <div class="gauge-grid" id="goals-gauges">
      {# Populated via JS from /api/goals #}
    </div>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Detailed Progress</h2>
    </div>
    <div id="goals-bars">
      {# Progress bars populated via JS #}
    </div>
  </section>
</div>
