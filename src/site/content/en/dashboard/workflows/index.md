---
title: 'Workflows — AIOrbit Control'
description: 'Monitor GitHub Actions workflows and scheduled sync jobs'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Recent Workflow Runs</h2>
    </div>
    <div class="workflow-list" id="workflow-run-list">
      {# Populated via JS from GitHub Actions API #}
    </div>
  </section>

  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">Job Timeline</h2>
    </div>
    <div id="workflow-job-timeline">
      <empty-state message="Select a workflow run to view job details"></empty-state>
    </div>
  </section>
</div>
