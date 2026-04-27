# 🛰️ AIOrbit Control

**Central Command for Agentic AI Marketing Workflows**

AIOrbit Control is the intelligent central hub that monitors, analyzes, and
optimizes AI Marketing Agents across multiple e-commerce platforms. It provides
real-time visibility, performance evaluation, and automated insights to ensure
your AI agents run at maximum efficiency.

> **Brand Personality**: Futuristic, precise, intelligent, reliable, data-driven
>
> **Visual Style**: Sci-fi dashboard with orbital/circular motifs, neon glow effects,
> clean data visualizations, minimalistic UI

---

## Monitored Platforms

| Platform | URL | Market |
|---|---|---|
| **GearPickle** | [gearpickle.com](https://gearpickle.com) | US e-commerce |
| **TSS Audio** | [tssaudio.vn](https://tssaudio.vn) | Vietnam audio e-commerce |
| **Onmee** | [onmee.vn](https://onmee.vn) | Vietnam e-commerce |

---

## Core Features

| # | Feature | Route | Status |
|---|---|---|---|
| 1 | **Overview Dashboard** — Global KPIs, cross-site comparison, health status | `/dashboard/` | 🔲 Phase 1 |
| 2 | **Site-Specific Monitoring** — GA4 metrics, Pinterest analytics, trends | `/dashboard/sites/[id]/` | 🔲 Phase 2 |
| 3 | **AI Agent Plan Management** — Plans, version history, execution logs | `/dashboard/agents/` | 🔲 Phase 3 |
| 4 | **Performance Analysis & AI Insights** — LLM-powered evaluation (Gemini) | `/dashboard/insights/` | 🔲 Phase 4 |
| 5 | **Goal & Progress Tracking** — KPI targets, gauges, forecast lines | `/dashboard/goals/` | 🔲 Phase 4 |
| 6 | **Cross-Site Intelligence** — Comparative analysis, anomaly detection | `/dashboard/insights/compare/` | 🔲 Phase 4 |
| 7 | **Agentic Workflow Monitoring** — GitHub Actions status, sync jobs | `/dashboard/workflows/` | 🔲 Phase 3 |
| 8 | **Reports & Alerts** — Automated reports, real-time notifications | `/dashboard/reports/` | 🔲 Phase 5 |
| 9 | **Admin & Settings** — Auth, API keys, LLM prompt templates | `/dashboard/settings/` | 🔲 Phase 5 |

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **SSG** | Eleventy (11ty) v1 | Static site generation |
| **Templates** | Nunjucks (`.njk`) | Page layouts and partials |
| **Components** | Lit Web Components | Interactive UI components |
| **Styles** | SCSS + Gorko (CUBE CSS) | Design tokens + utility classes |
| **Charts** | Chart.js | Data visualizations |
| **JS Bundling** | Rollup | ES module bundling |
| **Build** | Gulp | Asset pipeline (SCSS, fonts, images) |
| **State** | Unistore | Client-side state management |
| **Backend** | Firebase Cloud Functions | API proxy (GA4, Pinterest, Gemini) |
| **Database** | Firebase Firestore | Analytics snapshots, plans, insights |
| **AI/LLM** | Google Gemini | Performance analysis, recommendations |
| **Auth** | Firebase Auth | User authentication |
| **Hosting** | Firebase Hosting | Static site deployment |
| **CI/CD** | GitHub Actions | Build, test, deploy pipeline |

---

## Architecture

### Layout Chain

```text
base.njk          →  HTML shell (<head>, <body>)
  └── dashboard.njk  →  Dashboard shell (sidebar + topbar + content area)
       └── dashboard/*.md  →  Feature pages (overview, sites, agents, etc.)
```

### Data Flow

```text
External APIs (GA4, Pinterest, GitHub Actions)
  ↓
Firebase Cloud Functions (cron sync + HTTP proxy)
  ↓
Firebase Firestore (analytics snapshots, plans, insights)
  ↓
Client-side JS (fetch → Unistore → Lit Web Components → Chart.js)
```

### Design Tokens (CSS Custom Properties)

All AIOrbit brand tokens are prefixed with `--ao-`:

| Token | Value | Usage |
|---|---|---|
| `--ao-primary-bg` | `#0A1428` | Deep navy background |
| `--ao-accent-cyan` | `#00F0FF` | Electric cyan accent |
| `--ao-accent-purple` | `#8B5CF6` | Purple accent |
| `--ao-accent-violet` | `#A855F7` | Violet gradient end |
| `--ao-surface-0` to `--ao-surface-3` | Dark grays | Surface hierarchy |
| `--ao-text-primary/secondary/muted` | White → gray | Text hierarchy |
| `--ao-status-healthy/warning/critical` | Green/Yellow/Red | Health indicators |
| `--ao-glow-cyan/purple` | rgba glows | Neon glow effects |

---

## Project Structure

```text
AIOrbit-Control/
├── .github/workflows/
│   ├── check.yml                    # CI: lint + test + build
│   └── deploy.yml                   # Deploy to Firebase
│
├── functions/                       # ★ Firebase Cloud Functions (Phase 2)
│   └── src/
│       ├── api/                     # HTTP endpoints (GA4, Pinterest, Gemini)
│       └── cron/                    # Scheduled sync jobs
│
├── src/
│   ├── lib/                         # Client-side JS (Rollup bundles)
│   │   ├── app.js                   # Site entry point
│   │   ├── dashboard.js             # ★ Dashboard entry point
│   │   ├── store.js                 # Unistore state (+ dashboard state)
│   │   └── components/              # Lit Web Components
│   │       ├── Header/              # Existing header component
│   │       ├── Dashboard/           # ★ KPI cards, charts, tables (Phase 1)
│   │       ├── Agent/               # ★ Plan viewer, logs (Phase 3)
│   │       ├── Insights/            # ★ Insight cards, SWOT (Phase 4)
│   │       ├── Workflow/            # ★ Workflow status (Phase 3)
│   │       └── Shared/              # ★ Status indicator, selectors
│   │
│   ├── scss/
│   │   ├── _config.scss             # Gorko design token config
│   │   ├── next.scss                # Main SCSS entry (+ ao- tokens + imports)
│   │   ├── blocks/
│   │   │   ├── _dashboard.scss      # ★ Dashboard shell layout
│   │   │   ├── _kpi-card.scss       # ★ KPI card component
│   │   │   ├── _site-health.scss    # ★ Health status card
│   │   │   └── _chart-container.scss# ★ Chart wrapper
│   │   └── pages/
│   │       └── _dashboard-overview.scss # ★ Overview page styles
│   │
│   └── site/
│       ├── _data/
│       │   ├── site.js              # ★ Updated: AIOrbit branding + platforms
│       │   └── dashboard/           # ★ Dashboard data files
│       │       ├── sites.json       # Monitored platform configs
│       │       ├── kpi-targets.json # KPI targets per site
│       │       └── navigation.json  # Sidebar nav structure
│       ├── _includes/
│       │   ├── base.njk             # HTML shell
│       │   ├── default.njk          # Standard page layout
│       │   └── dashboard.njk        # ★ Dashboard layout (sidebar + topbar)
│       └── content/en/
│           ├── index.md             # ★ Redirects to /dashboard/
│           └── dashboard/           # ★ All dashboard pages
│               ├── index.md         # Overview (Feature 1)
│               ├── sites/           # Site monitoring (Feature 2)
│               ├── agents/          # AI agent plans (Feature 3)
│               ├── insights/        # AI insights + compare (Features 4, 6)
│               ├── goals/           # Goal tracking (Feature 5)
│               ├── workflows/       # Workflow monitor (Feature 7)
│               ├── reports/         # Reports & alerts (Feature 8)
│               └── settings/        # Admin & settings (Feature 9)
│
├── .eleventy.js                     # Eleventy SSG configuration
├── rollup.config.js                 # JS bundling (+ dashboard.js entry)
├── gulpfile.js                      # Gulp build tasks
├── firebase.json                    # Firebase Hosting config
├── .firebaserc                      # Firebase project: aiorbit-control
└── package.json                     # Dependencies
```

**Legend**: ★ = New/modified for AIOrbit Control

---

## Getting Started

### Prerequisites

- Node.js v16+ (recommended: use [nvm](https://github.com/nvm-sh/nvm))
- Firebase CLI: `npm install -g firebase-tools`

### Install

```bash
git clone https://github.com/onmee-llc/AIOrbit-Control.git
cd AIOrbit-Control
npm ci
```

### Development

```bash
npm run dev
```

Open `http://localhost:8080/dashboard/` to see the dashboard.

### Build

```bash
ELEVENTY_ENV=prod npm run build
```

### Deploy

```bash
npm run deploy
```

---

## Implementation Phases

### Phase 0: Foundation ✅
- [x] Project branding (site.js, README, .firebaserc)
- [x] Dashboard design tokens (CSS custom properties `--ao-*`)
- [x] Dashboard layout (`dashboard.njk` — sidebar + topbar + content)
- [x] Dashboard SCSS blocks (dashboard, kpi-card, site-health, chart-container)
- [x] All 13 page stubs created for 9 features
- [x] Dashboard JS entry point + Rollup config
- [x] Unistore state extended with dashboard properties
- [x] Homepage redirect → `/dashboard/`
- [x] CI/CD updated for new Firebase project

### Phase 1: Dashboard Shell + KPIs (Next)
- [ ] Build Lit Web Components: `<kpi-card>`, `<site-health-card>`, `<status-indicator>`
- [ ] Chart.js integration (traffic trends, revenue charts)
- [ ] Dashboard overview with mock data
- [ ] Install `chart.js` + `chartjs-adapter-luxon`

### Phase 2: Data Integrations
- [ ] Firebase Cloud Functions setup (`functions/`)
- [ ] GA4 Data API integration
- [ ] Pinterest API integration
- [ ] Firestore data models + cron sync

### Phase 3: Agent & Workflow Features
- [ ] Agent plan CRUD (Firestore)
- [ ] Lit WCs: plan viewer, execution log, version history
- [ ] GitHub Actions API integration
- [ ] Workflow status components

### Phase 4: AI Intelligence
- [ ] Gemini API integration
- [ ] AI insights, SWOT analysis
- [ ] Cross-site comparison engine
- [ ] Goal tracking with gauge/progress charts

### Phase 5: Reports, Alerts & Polish
- [ ] Report generation
- [ ] Alert/notification system
- [ ] Settings pages (API keys, users, prompts)
- [ ] Mobile responsiveness polish

---

## Color Palette

| Swatch | Name | Hex | Usage |
|---|---|---|---|
| 🟦 | Deep Navy | `#0A1428` | Primary background |
| 🔵 | Electric Cyan | `#00F0FF` | Primary accent, active states |
| 🟣 | Purple | `#8B5CF6` | Secondary accent, gradients |
| 🟪 | Violet | `#A855F7` | Gradient end |
| 🟢 | Emerald | `#10B981` | Healthy status |
| 🟡 | Amber | `#F59E0B` | Warning status |
| 🔴 | Red | `#EF4444` | Critical status |

---

## License

Apache-2.0
