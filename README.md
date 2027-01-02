# Nexus Campus

Nexus Campus is a multi-institution academic platform prototype. The current repository contains a React/Vite frontend and a temporary Express API backed by MongoDB. It is not yet the complete production platform described in the implementation plan.

## Delivery plan and working rules

See [NEXUS_CAMPUS_IMPLEMENTATION_PLAN.md](NEXUS_CAMPUS_IMPLEMENTATION_PLAN.md) for the agreed local-first stages and the long-term target roadmap.

- Start with Stage 0 before behavior refactors, new data tooling or broad folder migrations. A specifically approved, bounded structural move may proceed only with a backup, preserved behavior and targeted checks; it does not count as completing the audit.
- Keep implementation frontend-oriented. Until the actual database is supplied and approved, use only local MongoDB behind the existing API for synthetic development and testing.
- The browser communicates with the API; it must never connect directly to MongoDB or receive database credentials.
- Clearly identify demo/simulated features. A local demonstration is not proof of production-grade authentication, authorization, privacy or security.
- Do not treat the proposed future folder layout as current or create empty future folders.

## Current repository structure

```text
NEXUS-CAMPUS/
├── Backend/
│   └── nexus-campus-api/
│       ├── src/
│       │   ├── config/       # environment validation
│       │   ├── db/           # MongoDB connection and indexes
│       │   ├── middleware/   # current auth and role checks
│       │   ├── routes/       # Express API routes
│       │   └── security/     # sessions and password helpers
│       ├── test/             # current Node.js tests
│       └── .env.example      # placeholders only
├── Frontend/
│   └── nexus-campus-app/
│       └── src/
│           ├── app/          # application/router
│           ├── config/       # public-site configuration
│           ├── features/     # current feature areas, including platform-admin
│           └── shared/       # layouts, components, theme and utilities
├── agent.md                 # coding-agent handoff and repository guidance
└── NEXUS_CAMPUS_IMPLEMENTATION_PLAN.md
```

This is the current layout, not the complete proposed future module structure. The current Super Admin pages live in `features/platform-admin`; other areas remain where implemented until their workflows are audited and migrated in focused slices.

## Local development

For API-backed frontend testing, start a local MongoDB service first. The API reads `MONGODB_URI`; `.env.example` uses `mongodb://127.0.0.1:27017/nexus_campus_dev`. Do not point this local setup at a production or shared database.

**Terminal 1 — API, from the repository root:**

```powershell
Set-Location .\Backend\nexus-campus-api
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Edit .env: use a local-only generated SESSION_SECRET (at least 32 characters)
# and synthetic local Super Admin credentials.
npm run dev
```

**Terminal 2 — frontend, from the repository root:**

```powershell
Set-Location .\Frontend\nexus-campus-app
npm run dev
```

Vite proxies relative `/api` requests to `http://127.0.0.1:4000`. MongoDB credentials and `MONGODB_URI` belong only in the backend environment, never in frontend variables or browser bundles. The API creates its indexes and seeds the configured Super Admin at startup. Use synthetic records only; do not add an automatic destructive database reset to startup.

If dependencies are not installed, run `npm install` separately in the frontend or API directory as needed. The root `.gitignore` ignores `.env` files; never commit local credentials or real applicant/student data.

### Checks

From `Frontend/nexus-campus-app`:

```powershell
npm run lint
npm run build
```

From `Backend/nexus-campus-api`:

```powershell
npm test
```

The frontend currently has lint/build scripts; the API uses Node's test runner. Follow the plan's tooling decisions before adding new test dependencies.

## Current frontend routes

- `/` — public landing page.
- `/terms`, `/privacy`, `/contact`, `/faq` — public information pages.
- `/institute/register` — current institution application form.
- `/admin/login` — platform sign-in.
- `/admin` — Super Admin dashboard; regular admin workspace is still in progress.
- `/admin/content` — Super Admin website-content editor.
- `/institutes/:slug/login` — institute-scoped sign-in.
- `/institutes/:slug/portal` — protected institute workspace.
- `/helpdesk` — protected helpdesk workspace, currently in progress.

These are current prototype routes. The planned gateway, applicant tracking, reviewer, activation and expanded role routes are future work; preserve current routes or document redirects during approved migrations.

## Current capabilities and demo boundaries

Current role names in the API include `super_admin`, `admin`, `helpdesk`, `institute_admin`, `student`, `teacher` and `batch_coordinator`. The proposed Platform Reviewer, Platform Support and expanded institutional roles are not all implemented. Check `agent.md` and the implementation plan for current-versus-target details.

Student/teacher schedules, timetable workbook imports, syllabus progress, extra-class planning and leave workflows include sample or browser-local behavior. They are not all persisted through the API. Current institute approval also creates an initial institute-admin account with temporary credentials; the planned independent verification and secure invitation/activation flow has not yet replaced that prototype behavior.

The payment section is informational only. Do not invent prices, final terms, payment-provider behavior or processing.

## GitHub Pages

The `.github/workflows/deploy-pages.yml` workflow builds the static frontend. GitHub Pages does not provide the API or MongoDB; sign-in and API-backed data require the configured backend.

For the verified frontend feature map and behavior details, see [Frontend/nexus-campus-app/README.md](Frontend/nexus-campus-app/README.md).
