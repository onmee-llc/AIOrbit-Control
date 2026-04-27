---
title: 'API Keys — Settings — AIOrbit Control'
description: 'Manage API key configurations for data integrations'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">API Key Configuration</h2>
    </div>
    <p style="color: var(--ao-text-muted); font-size: 0.8125rem; margin-bottom: 1rem;">
      API keys are stored as Firebase environment parameters. Update via <code>firebase functions:config:set</code> or the Firebase Console.
    </p>

    <div class="settings-section">
      <h3 class="settings-section__title">Google Analytics (GA4)</h3>
      <div class="settings-field">
        <span class="settings-field__label">Service Account</span>
        <div class="settings-field__input">
          <input type="text" placeholder="Configured via Firebase service account" disabled />
          <span class="settings-field__hint">GA4 uses the default Firebase service account with Analytics Data API access.</span>
        </div>
      </div>
    </div>

    <div class="settings-section">
      <h3 class="settings-section__title">Pinterest API</h3>
      <div class="settings-field">
        <span class="settings-field__label">Access Token</span>
        <div class="settings-field__input">
          <input type="password" placeholder="••••••••" disabled />
          <span class="settings-field__hint">Set via: <code>firebase functions:params:set PINTEREST_ACCESS_TOKEN=&lt;token&gt;</code></span>
        </div>
      </div>
    </div>

    <div class="settings-section">
      <h3 class="settings-section__title">Google Gemini</h3>
      <div class="settings-field">
        <span class="settings-field__label">API Key</span>
        <div class="settings-field__input">
          <input type="password" placeholder="••••••••" disabled />
          <span class="settings-field__hint">Set via: <code>firebase functions:params:set GEMINI_API_KEY=&lt;key&gt;</code></span>
        </div>
      </div>
    </div>

    <div class="settings-section">
      <h3 class="settings-section__title">GitHub</h3>
      <div class="settings-field">
        <span class="settings-field__label">Token</span>
        <div class="settings-field__input">
          <input type="password" placeholder="••••••••" disabled />
          <span class="settings-field__hint">Set via: <code>firebase functions:params:set GITHUB_TOKEN=&lt;token&gt;</code></span>
        </div>
      </div>
      <div class="settings-field">
        <span class="settings-field__label">Repository</span>
        <div class="settings-field__input">
          <input type="text" placeholder="owner/repo" disabled />
          <span class="settings-field__hint">Set via: <code>firebase functions:params:set GITHUB_REPO=&lt;owner/repo&gt;</code></span>
        </div>
      </div>
    </div>
  </section>
</div>
