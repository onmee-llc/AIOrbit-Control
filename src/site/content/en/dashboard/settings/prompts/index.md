---
title: 'LLM Prompts — Settings — AIOrbit Control'
description: 'Configure Gemini AI prompt templates'
---

<div class="dashboard-overview">
  <section class="dashboard-overview__section">
    <div class="dashboard-overview__section-header">
      <h2 class="dashboard-overview__section-title">LLM Prompt Templates</h2>
    </div>
    <p style="color: var(--ao-text-muted); font-size: 0.8125rem; margin-bottom: 1rem;">
      Customize the prompts used by Gemini AI for generating insights, SWOT analyses, and reports.
    </p>

    <div class="settings-section">
      <h3 class="settings-section__title">Performance Analysis Prompt</h3>
      <div class="settings-field">
        <span class="settings-field__label">System Prompt</span>
        <div class="settings-field__input">
          <textarea rows="4" placeholder="You are an expert digital marketing analyst...">You are an expert digital marketing analyst. Analyze the following daily metrics and return insights.</textarea>
          <span class="settings-field__hint">Used for POST /api/insights/analyze</span>
        </div>
      </div>
    </div>

    <div class="settings-section">
      <h3 class="settings-section__title">SWOT Analysis Prompt</h3>
      <div class="settings-field">
        <span class="settings-field__label">System Prompt</span>
        <div class="settings-field__input">
          <textarea rows="4" placeholder="You are a senior digital strategist...">You are a senior digital strategist. Perform a SWOT analysis based on the following performance data.</textarea>
          <span class="settings-field__hint">Used for POST /api/insights/swot/:siteId</span>
        </div>
      </div>
    </div>

    <div class="settings-section">
      <h3 class="settings-section__title">Cross-Site Comparison Prompt</h3>
      <div class="settings-field">
        <span class="settings-field__label">System Prompt</span>
        <div class="settings-field__input">
          <textarea rows="4" placeholder="You are a portfolio analytics expert...">You are a portfolio analytics expert. Compare these sites and identify which performs best on each metric.</textarea>
          <span class="settings-field__hint">Used for POST /api/insights/compare</span>
        </div>
      </div>
    </div>

    <div class="settings-actions">
      <button class="settings-btn settings-btn--primary" disabled>Save Templates</button>
      <button class="settings-btn" disabled>Reset to Defaults</button>
    </div>
  </section>
</div>
