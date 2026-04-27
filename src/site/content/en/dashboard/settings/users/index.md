---
title: 'Users — Settings — AIOrbit Control'
description: 'Manage user access and permissions'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">User Management</h2>
    </div>
    <p style="color: var(--ao-text-muted); font-size: 0.8125rem; margin-bottom: 1rem;">
      Users are managed via Firebase Authentication. Add or remove users from the Firebase Console.
    </p>

    <div class="settings-section">
      <h3 class="settings-section__title">Current Users</h3>
      <div id="users-list">
        <empty-state message="User list is managed via Firebase Console"></empty-state>
      </div>
    </div>
  </section>
</div>
