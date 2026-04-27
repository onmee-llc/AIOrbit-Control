# 🛰️ AIOrbit Control — Architecture Proposal (Revised)

> Xây dựng trên nền tảng source code hiện tại: **Eleventy + Nunjucks + Lit + SCSS/Gorko + Gulp/Rollup + Firebase**

---

## 1. Nguyên tắc kiến trúc

- ✅ **Giữ nguyên** toàn bộ Eleventy SSG, Nunjucks templates, Lit Web Components, SCSS/Gorko, Gulp + Rollup
- ✅ **Follow** layout patterns hiện tại (`base.njk → default.njk → page.njk`)
- ✅ **Mở rộng** thêm pages, components, data sources cho dashboard
- ✅ **Bổ sung** chỉ thư viện cần thiết (charting, API clients)
- ❌ **Không thay thế** framework, build pipeline, hoặc template engine

---

## 2. Current Stack → Extensions

| Layer | Giữ nguyên | Bổ sung |
|---|---|---|
| **SSG** | Eleventy 11ty v1 | Thêm pages cho dashboard |
| **Templates** | Nunjucks (`.njk`) | Thêm layouts + partials cho dashboard |
| **Components** | Lit Web Components | Thêm WC cho charts, KPI cards, etc. |
| **Styles** | SCSS + Gorko (CUBE CSS) | Thêm design tokens + blocks cho dashboard theme |
| **JS Bundling** | Rollup | Thêm entry points cho dashboard modules |
| **State** | Unistore | Mở rộng store cho dashboard state |
| **Build** | Gulp | Thêm tasks nếu cần |
| **Hosting** | Firebase Hosting | + Firebase Cloud Functions (backend API) |
| **CI/CD** | GitHub Actions | Mở rộng deploy pipeline |
| **Data** | Static YAML/JSON | + Firestore + GA4 API + Pinterest API |

---

## 3. Cấu trúc thư mục bổ sung

Dưới đây là các **thư mục/files MỚI** sẽ thêm vào (★), bên cạnh cấu trúc hiện tại:

```
AIOrbit-Control/
├── .eleventy.js                          # ← Mở rộng: thêm collections, filters, shortcodes
├── firebase.json                         # ← Mở rộng: thêm rewrites cho Cloud Functions
├── .firebaserc                           # ← Cập nhật project name
│
├── ★ functions/                          # Firebase Cloud Functions (Backend API)
│   ├── package.json
│   ├── tsconfig.json
│   ├── src/
│   │   ├── index.ts                      # Function exports
│   │   ├── api/
│   │   │   ├── ga4.ts                    # GA4 Data API proxy
│   │   │   ├── pinterest.ts              # Pinterest Analytics API
│   │   │   ├── github-workflows.ts       # GitHub Actions API
│   │   │   └── insights.ts              # LLM analysis endpoint
│   │   ├── cron/
│   │   │   ├── sync-analytics.ts         # Scheduled GA4 data sync
│   │   │   └── sync-pinterest.ts         # Scheduled Pinterest sync
│   │   ├── lib/
│   │   │   ├── firestore.ts              # DB helpers
│   │   │   ├── ga4-client.ts             # GA4 API client
│   │   │   ├── pinterest-client.ts       # Pinterest API client
│   │   │   └── llm-analyzer.ts           # LLM (Gemini) integration
│   │   └── types/
│   │       ├── site.ts
│   │       ├── analytics.ts
│   │       ├── agent-plan.ts
│   │       └── insight.ts
│   └── .env.example
│
├── src/
│   ├── lib/                              # Client-side JS (Rollup bundles)
│   │   ├── app.js                        # ← Giữ nguyên
│   │   ├── store.js                      # ← Mở rộng: thêm dashboard state
│   │   ├── ★ dashboard.js               # Dashboard entry point (new Rollup entry)
│   │   ├── ★ dashboard-charts.js        # Chart rendering module
│   │   ├── ★ api-client.js              # Client-side API calls to Cloud Functions
│   │   ├── components/                   # Lit Web Components
│   │   │   ├── Header/                   # ← Giữ nguyên
│   │   │   ├── ★ Dashboard/
│   │   │   │   ├── KPICard.js            # KPI metric card component
│   │   │   │   ├── SiteHealthCard.js     # Health status (Green/Yellow/Red)
│   │   │   │   ├── MetricChart.js        # Line/Bar chart wrapper
│   │   │   │   ├── GaugeChart.js         # Goal progress gauge
│   │   │   │   ├── ProgressBar.js        # Target progress bar
│   │   │   │   ├── DataTable.js          # Sortable data table
│   │   │   │   ├── DateRangePicker.js    # Date range selector
│   │   │   │   ├── AlertBanner.js        # Alert/notification banner
│   │   │   │   └── SparklineChart.js     # Inline sparkline
│   │   │   ├── ★ Agent/
│   │   │   │   ├── AgentPlanViewer.js    # Plan detail view
│   │   │   │   ├── PlanVersionHistory.js # Version changelog
│   │   │   │   ├── ExecutionLog.js       # Agent execution log viewer
│   │   │   │   └── PlanEditor.js         # Plan editing (Phase 2)
│   │   │   ├── ★ Insights/
│   │   │   │   ├── InsightCard.js        # AI insight display card
│   │   │   │   ├── SWOTPanel.js          # Strengths/Weaknesses panel
│   │   │   │   └── RecommendationList.js # Action recommendations
│   │   │   ├── ★ Workflow/
│   │   │   │   ├── WorkflowStatus.js     # GitHub Actions status
│   │   │   │   └── JobTimeline.js        # Execution timeline
│   │   │   └── ★ Shared/
│   │   │       ├── StatusIndicator.js    # Green/Yellow/Red dot
│   │   │       ├── SiteSelector.js       # Site picker dropdown
│   │   │       ├── LoadingSkeleton.js    # Loading state
│   │   │       └── EmptyState.js         # No data state
│   │   └── utils/
│   │       ├── ★ kpi-calculations.js    # KPI math helpers
│   │       ├── ★ date-helpers.js        # Date formatting
│   │       └── ★ chart-config.js        # Chart.js default configs
│   │
│   ├── scss/
│   │   ├── _config.scss                  # ← Mở rộng: thêm dashboard design tokens
│   │   ├── next.scss                     # ← Mở rộng: import dashboard blocks
│   │   ├── blocks/
│   │   │   ├── ★ _dashboard.scss        # Dashboard grid layout
│   │   │   ├── ★ _kpi-card.scss         # KPI card styles
│   │   │   ├── ★ _site-health.scss      # Health indicator styles
│   │   │   ├── ★ _data-table.scss       # Data table styles
│   │   │   ├── ★ _chart-container.scss  # Chart wrapper styles
│   │   │   ├── ★ _agent-plan.scss       # Agent plan viewer
│   │   │   ├── ★ _insight-card.scss     # Insight card
│   │   │   ├── ★ _workflow-status.scss  # Workflow monitor
│   │   │   ├── ★ _gauge.scss            # Gauge chart
│   │   │   └── ★ _alert-banner.scss     # Alerts
│   │   ├── pages/
│   │   │   ├── ★ _dashboard-overview.scss
│   │   │   ├── ★ _site-detail.scss
│   │   │   ├── ★ _agents.scss
│   │   │   ├── ★ _insights.scss
│   │   │   └── ★ _settings.scss
│   │   └── web-components/
│   │       ├── ★ _web-kpi-card.scss
│   │       ├── ★ _web-metric-chart.scss
│   │       └── ★ _web-data-table.scss
│   │
│   ├── site/
│   │   ├── _data/
│   │   │   ├── site.js                   # ← Cập nhật: title, URL, branding
│   │   │   ├── ★ dashboard/
│   │   │   │   ├── sites.json            # Site configs (gearpickle, tssaudio, onmee)
│   │   │   │   ├── kpi-targets.json      # KPI targets per site
│   │   │   │   └── navigation.json       # Dashboard nav structure
│   │   │   └── ★ i18n/
│   │   │       └── dashboard.yml         # Dashboard UI strings
│   │   │
│   │   ├── _collections/
│   │   │   └── ★ dashboard.js            # Dashboard-specific collections
│   │   │
│   │   ├── _filters/
│   │   │   ├── ★ format-number.js        # Number formatting (1,234 / 1.2K)
│   │   │   ├── ★ format-currency.js      # Currency formatting
│   │   │   ├── ★ percent-change.js       # +12.5% / -3.2%
│   │   │   └── ★ status-color.js         # Map value → green/yellow/red
│   │   │
│   │   ├── _includes/
│   │   │   ├── ★ dashboard.njk           # Dashboard layout (extends default.njk)
│   │   │   ├── ★ dashboard-sidebar.njk   # Dashboard sidebar layout
│   │   │   ├── partials/
│   │   │   │   ├── site-header.njk       # ← Cập nhật: thêm dashboard nav
│   │   │   │   ├── ★ dashboard-nav.njk  # Dashboard sidebar navigation
│   │   │   │   ├── ★ dashboard-topbar.njk# Top bar with site selector
│   │   │   │   ├── ★ kpi-grid.njk       # KPI cards grid partial
│   │   │   │   ├── ★ site-health-panel.njk # Health status panel
│   │   │   │   ├── ★ chart-section.njk  # Chart area partial
│   │   │   │   └── ★ alert-list.njk     # Alert list partial
│   │   │   └── components/
│   │   │       ├── ★ DashboardCard.js    # Dashboard card shortcode
│   │   │       ├── ★ ChartEmbed.js       # Chart embed shortcode
│   │   │       └── ★ StatusBadge.js      # Status badge shortcode
│   │   │
│   │   └── content/en/
│   │       ├── index.md                  # ← Cập nhật: redirect hoặc dashboard home
│   │       ├── ★ dashboard/
│   │       │   ├── index.md              # Feature 1: Overview Dashboard
│   │       │   ├── dashboard.11tydata.js # Dashboard layout + page scripts
│   │       │   │
│   │       │   ├── sites/
│   │       │   │   ├── index.md          # Sites list
│   │       │   │   ├── gearpickle.md     # Feature 2: gearpickle.com detail
│   │       │   │   ├── tssaudio.md       # Feature 2: tssaudio.vn detail
│   │       │   │   └── onmee.md          # Feature 2: onmee.vn detail
│   │       │   │
│   │       │   ├── agents/
│   │       │   │   ├── index.md          # Feature 3: Agent plans list
│   │       │   │   ├── gearpickle.md     # Agent plan: gearpickle
│   │       │   │   ├── tssaudio.md       # Agent plan: tssaudio
│   │       │   │   └── onmee.md          # Agent plan: onmee
│   │       │   │
│   │       │   ├── insights/
│   │       │   │   ├── index.md          # Feature 4: AI Analysis
│   │       │   │   └── compare.md        # Feature 6: Cross-site intel
│   │       │   │
│   │       │   ├── goals/
│   │       │   │   └── index.md          # Feature 5: Goal tracking
│   │       │   │
│   │       │   ├── workflows/
│   │       │   │   └── index.md          # Feature 7: Workflow monitor
│   │       │   │
│   │       │   ├── reports/
│   │       │   │   └── index.md          # Feature 8: Reports & alerts
│   │       │   │
│   │       │   └── settings/
│   │       │       ├── index.md          # Feature 9: Admin settings
│   │       │       ├── api-keys.md       # API key management
│   │       │       ├── users.md          # User management
│   │       │       └── prompts.md        # LLM prompt templates
│   │       │
│   │       └── learn/                    # ← Giữ nguyên (content hiện tại)
│   │
│   └── images/
│       └── ★ dashboard/                  # Dashboard-specific images/icons
│           ├── logo-aiorbit.svg
│           ├── icon-gearpickle.svg
│           ├── icon-tssaudio.svg
│           └── icon-onmee.svg
```

---

## 4. Layout Chain cho Dashboard

Theo pattern hiện tại: `base.njk → default.njk → homepage.njk → page.md`

Dashboard sẽ follow cùng pattern:

```
base.njk (giữ nguyên: <html>, <head>, <body>)
  └── dashboard.njk (MỚI: sidebar + topbar + main area)
       └── dashboard/index.md (Overview page)
       └── dashboard/sites/gearpickle.md (Site detail page)
       └── dashboard/agents/index.md (Agent plans page)
       └── ...
```

### `dashboard.njk` — Dashboard Layout

```njk
---
layout: base
---
<a href="#main" class="skip-link button" data-type="primary">Skip to content</a>

<div class="dashboard-shell">
  {# Sidebar Navigation #}
  {% include 'partials/dashboard-nav.njk' %}

  <div class="dashboard-main">
    {# Top Bar with site selector + user #}
    {% include 'partials/dashboard-topbar.njk' %}

    {# Main Content Area #}
    <main id="main" class="dashboard-content">
      {{ content | safe }}
    </main>
  </div>
</div>

{% include 'partials/script-loader.njk' %}
```

---

## 5. Thư viện bổ sung (npm packages)

Chỉ bổ sung những gì **cần thiết**:

| Package | Mục đích | Loại |
|---|---|---|
| `chart.js` | Charting (line, bar, doughnut, gauge) | dependency |
| `chartjs-adapter-luxon` | Date adapter cho Chart.js (dùng luxon đã có) | dependency |
| `firebase-admin` | Server-side Firebase (Cloud Functions) | functions/dep |
| `firebase-functions` | Cloud Functions runtime | functions/dep |
| `@google-analytics/data` | GA4 Data API client | functions/dep |
| `@googleapis/analyticsdata` | Alternative GA4 client | functions/dep |
| `node-fetch` (đã có) | HTTP requests cho Pinterest API | — |
| `@google/generative-ai` | Gemini API cho LLM analysis | functions/dep |

> [!NOTE]
> Không cần thêm React, Next.js, Zustand, hay bất kỳ framework mới. Toàn bộ chart rendering sẽ qua Chart.js + Lit Web Components.

---

## 6. Rollup Entry Points bổ sung

Thêm vào `rollup.config.js`:

```js
const devConfig = {
  input: [
    './src/lib/app.js',                // ← Giữ nguyên
    './src/lib/lesson-calendar.js',    // ← Giữ nguyên
    './src/lib/learn-filter.js',       // ← Giữ nguyên
    './src/lib/study-toolbox.js',      // ← Giữ nguyên
    './src/lib/dashboard.js',          // ★ MỚI: Dashboard core
    './src/lib/dashboard-charts.js',   // ★ MỚI: Chart rendering
  ],
  // ...
};
```

---

## 7. Unistore State mở rộng

Thêm vào `src/lib/store.js`:

```js
const initialState = {
  // === Giữ nguyên state hiện tại ===
  checkingSignedInState: true,
  isSignedIn: Boolean(localStorage['webdev_isSignedIn']),
  // ...

  // === ★ MỚI: Dashboard state ===
  // Site đang được chọn xem
  activeSiteId: 'all',  // 'all' | 'gearpickle' | 'tssaudio' | 'onmee'

  // Date range filter
  dateRange: { start: null, end: null, preset: 'last30days' },

  // KPI data cache
  kpiData: null,
  kpiLoading: false,

  // Site health statuses
  siteHealthMap: {},  // { gearpickle: 'healthy', tssaudio: 'warning', ... }

  // Active alerts
  alerts: [],
  alertsLoading: false,

  // Dashboard navigation state
  dashboardNavOpen: true,
};
```

---

## 8. SCSS Design Tokens mở rộng

Thêm vào `src/scss/_config.scss` — AIOrbit brand colors:

```scss
// ★ AIOrbit Control — Dashboard Theme
$aiorbit-colors: (
  'primary-bg':       #0A1428,
  'primary-accent':   #00F0FF,
  'accent-purple':    #8B5CF6,
  'accent-violet':    #A855F7,
  'surface-0':        #050B18,
  'surface-1':        #0A1428,
  'surface-2':        #111D35,
  'surface-3':        #1A2744,
  'text-primary':     #FFFFFF,
  'text-secondary':   #94A3B8,
  'text-muted':       #64748B,
  'status-healthy':   #10B981,
  'status-warning':   #F59E0B,
  'status-critical':  #EF4444,
  'glow-cyan':        rgba(0, 240, 255, 0.3),
  'glow-purple':      rgba(139, 92, 246, 0.3),
);
```

---

## 9. Firebase Cloud Functions (Backend API)

Cấu trúc **tách biệt** trong `functions/` directory:

```
functions/
├── package.json              # Separate deps: firebase-functions, firebase-admin, etc.
├── tsconfig.json
└── src/
    ├── index.ts              # Export all HTTP functions + cron triggers
    ├── api/
    │   ├── ga4.ts            # GET /api/analytics/ga4?siteId=X&dateRange=Y
    │   ├── pinterest.ts      # GET /api/analytics/pinterest?siteId=X
    │   ├── github-workflows.ts # GET /api/workflows
    │   └── insights.ts       # POST /api/insights/analyze
    ├── cron/
    │   ├── sync-analytics.ts # Chạy mỗi giờ: pull GA4 → Firestore
    │   └── sync-pinterest.ts # Chạy mỗi ngày: pull Pinterest → Firestore
    └── lib/
        ├── firestore.ts      # Firestore read/write helpers
        ├── ga4-client.ts     # Google Analytics Data API wrapper
        ├── pinterest-client.ts
        └── llm-analyzer.ts   # Gemini API: analyze performance, generate insights
```

`firebase.json` sẽ thêm rewrites:

```json
{
  "hosting": {
    "rewrites": [
      { "source": "/api/**", "function": "api" }
    ]
  },
  "functions": {
    "source": "functions",
    "runtime": "nodejs18"
  }
}
```

---

## 10. Feature → Page Mapping

| # | Feature | Page Path | Layout | Key Components |
|---|---|---|---|---|
| 1 | Overview Dashboard | `/dashboard/` | `dashboard.njk` | `<kpi-card>`, `<site-health-card>`, `<metric-chart>` |
| 2 | Site Monitoring | `/dashboard/sites/gearpickle/` | `dashboard.njk` | `<metric-chart>`, `<data-table>`, `<date-range-picker>` |
| 3 | Agent Plan Mgmt | `/dashboard/agents/` | `dashboard.njk` | `<agent-plan-viewer>`, `<plan-version-history>`, `<execution-log>` |
| 4 | AI Insights | `/dashboard/insights/` | `dashboard.njk` | `<insight-card>`, `<swot-panel>`, `<recommendation-list>` |
| 5 | Goal Tracking | `/dashboard/goals/` | `dashboard.njk` | `<gauge-chart>`, `<progress-bar>`, `<kpi-card>` |
| 6 | Cross-Site Intel | `/dashboard/insights/compare/` | `dashboard.njk` | `<metric-chart>` (multi-site), `<data-table>` |
| 7 | Workflow Monitor | `/dashboard/workflows/` | `dashboard.njk` | `<workflow-status>`, `<job-timeline>` |
| 8 | Reports & Alerts | `/dashboard/reports/` | `dashboard.njk` | `<alert-banner>`, `<data-table>` |
| 9 | Admin & Settings | `/dashboard/settings/` | `dashboard.njk` | Form fields (existing pattern) |

---

## 11. Data Flow

```mermaid
graph TB
    subgraph External["External APIs"]
        GA4["GA4 Data API"]
        PIN["Pinterest API"]
        GH["GitHub Actions API"]
        LLM["Gemini AI"]
    end

    subgraph Functions["Firebase Cloud Functions"]
        CRON["Cron Jobs<br/>(sync-analytics, sync-pinterest)"]
        API["HTTP API<br/>(/api/analytics, /api/insights)"]
    end

    subgraph Firebase["Firebase"]
        FS["Firestore<br/>(analytics snapshots, plans, insights)"]
        AUTH["Firebase Auth"]
        HOST["Firebase Hosting<br/>(Eleventy static pages)"]
    end

    subgraph Client["Browser (Lit + Unistore)"]
        STORE["Unistore Store"]
        WC["Lit Web Components<br/>(KPI cards, charts, tables)"]
        CHARTJS["Chart.js"]
    end

    GA4 --> CRON
    PIN --> CRON
    CRON --> FS
    GH --> API
    LLM --> API
    FS --> API
    API --> STORE
    AUTH --> STORE
    STORE --> WC
    WC --> CHARTJS
    HOST --> Client
```

---

## 12. Firestore Collections

```
firestore/
├── sites/                          # Site configurations
│   ├── gearpickle/
│   ├── tssaudio/
│   └── onmee/
│       ├── analytics/              # Subcollection: daily snapshots
│       │   ├── 2026-04-27
│       │   └── ...
│       └── pinterest/              # Subcollection: pinterest data
│           ├── 2026-04-27
│           └── ...
│
├── agent-plans/                    # AI Agent plans
│   ├── {planId}/
│   │   ├── siteId, version, status, keywords, ...
│   │   └── changelog[]
│
├── insights/                       # AI-generated insights
│   ├── {insightId}/
│   │   └── siteId, type, title, score, generatedAt
│
├── goals/                          # KPI goals per site
│   ├── {goalId}/
│   │   └── siteId, metric, target, current, period
│
├── alerts/                         # Active alerts
│   └── {alertId}/
│
└── execution-logs/                 # Agent execution history
    └── {logId}/
```

---

## 13. Implementation Phases

### Phase 0: Foundation (1 tuần)
- [ ] Cập nhật `site.js`: title, URL, branding cho AIOrbit Control
- [ ] Thêm dashboard design tokens vào `_config.scss`
- [ ] Tạo `dashboard.njk` layout
- [ ] Tạo `dashboard-nav.njk` + `dashboard-topbar.njk` partials
- [ ] Tạo page stubs: `dashboard/index.md`, `dashboard/sites/`, etc.
- [ ] Thêm `dashboard.js` vào Rollup config
- [ ] Install `chart.js` + `chartjs-adapter-luxon`
- [ ] Cập nhật `.eleventy.js`: thêm filters + shortcodes mới

### Phase 1: Dashboard Shell + KPIs (2 tuần)
- [ ] Build Lit WC: `<kpi-card>`, `<site-health-card>`, `<status-indicator>`
- [ ] Build SCSS blocks: `_dashboard.scss`, `_kpi-card.scss`, `_site-health.scss`
- [ ] Dashboard overview page với mock data
- [ ] Cross-site comparison grid
- [ ] Setup `functions/` directory + Firebase Cloud Functions project

### Phase 2: Data Integrations (2-3 tuần)
- [ ] GA4 Data API integration (Cloud Function)
- [ ] Pinterest API integration (Cloud Function)
- [ ] Firestore data models + cron sync jobs
- [ ] Build Lit WC: `<metric-chart>`, `<date-range-picker>`, `<data-table>`
- [ ] Site detail pages với real data

### Phase 3: Agent & Workflow Features (2 tuần)
- [ ] Agent plan CRUD (Firestore)
- [ ] Build Lit WC: `<agent-plan-viewer>`, `<execution-log>`, `<plan-version-history>`
- [ ] GitHub Actions API integration
- [ ] Build Lit WC: `<workflow-status>`, `<job-timeline>`

### Phase 4: AI Intelligence (2 tuần)
- [ ] Gemini API integration cho analysis
- [ ] Build Lit WC: `<insight-card>`, `<swot-panel>`, `<recommendation-list>`
- [ ] Cross-site comparison engine
- [ ] Goal tracking: `<gauge-chart>`, `<progress-bar>`

### Phase 5: Reports, Alerts & Polish (1-2 tuần)
- [ ] Alert/notification system
- [ ] Report generation
- [ ] Settings pages (API keys, users, prompts)
- [ ] Mobile responsiveness
- [ ] Performance optimization

---

## 14. Quyết định cần xác nhận

> [!IMPORTANT]
> Vui lòng xác nhận các quyết định sau trước khi bắt đầu implement:

1. **Firebase project**: Tạo mới hay dùng lại `dailymastery`?
2. **LLM provider**: Google Gemini hay OpenAI?
3. **Charting**: Chart.js (nhẹ, vanilla JS friendly) hay thư viện khác?
4. **Content cũ** (learn/topic-*): Giữ song song hay ẩn đi?
5. **Homepage**: Redirect `/` → `/dashboard/` hay giữ homepage cũ + thêm nav link?
