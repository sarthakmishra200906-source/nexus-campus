# Agent handoff: Nexus Campus

## Source of truth and immediate workflow

- Product requirements and execution order: [NEXUS_CAMPUS_IMPLEMENTATION_PLAN.md](NEXUS_CAMPUS_IMPLEMENTATION_PLAN.md).
- Current user-facing and startup overview: [README.md](README.md).
- Frontend-specific behavior: [Frontend/nexus-campus-app/README.md](Frontend/nexus-campus-app/README.md).
- The agreed near-term stages are local-first Stages 0–9. Start at Stage 0: inspect and document the repository before behavior refactors or data tooling. Only proceed with a specifically user-approved, bounded structural move when a backup exists, behavior is preserved and focused checks pass; this is not completion of the audit.
- Do not infer repository architecture from an unverified plan/pasted description. The current working tree is React/Vite plus Express/MongoDB. PostgreSQL/FastAPI is not an implemented backend here; treat it as a separate proposal unless its source is located and confirmed.
- The implementation priority is frontend workflows. Until the team supplies and approves the actual database, use only the local MongoDB connection behind the existing API for synthetic development and tests.

## Agreed local data boundary

```text
React frontend ── relative /api requests ──> Express API ── MONGODB_URI ──> local MongoDB
```

- The browser must never connect directly to MongoDB or receive a MongoDB URI/credential.
- Local API config lives in ignored `Backend/nexus-campus-api/.env`, based on `.env.example`; the frontend Vite proxy forwards `/api` to `http://127.0.0.1:4000`.
- The example local MongoDB URI is `mongodb://127.0.0.1:27017/nexus_campus_dev`. Use synthetic data only.
- The API currently creates MongoDB indexes and seeds the configured Super Admin when it starts. `.env.example` contains placeholders; set a local-only generated `SESSION_SECRET` (at least 32 characters) and synthetic credentials in `.env`.
- Never commit `.env`, tokens, passwords or real applicant/student information. Do not add an automatic destructive reset to startup. Any future reset/seed command must be explicit and refuse non-local/non-demo database URIs.
- The local demo is for exercising workflows. It does not establish production-grade authentication, authorization, security, privacy, notification delivery or availability.
- When the actual database is supplied, integrate it only through the backend/API. Keep frontend contracts vendor-independent; do not migrate local demo accounts/data into production by default.

## Stage 0 audit instructions

Before implementing or restructuring:

1. Inspect repository folders, manifests, scripts, environment examples and ignore rules.
2. Inventory current routes, layouts, components, forms, state/local storage, styles and dependencies.
3. Trace authentication/session restoration and one API-backed workflow end-to-end.
4. Inventory actual Express routes, middleware, errors, MongoDB collections/indexes/seeds and data references; separate implemented facts from proposals.
5. Record roles and features as working, partial, simulated, missing, blocked or out of agreed scope, with evidence.
6. Reproduce local MongoDB → API → Vite startup and run existing checks without adding tools or changing code.
7. Review findings with the user/team lead before starting Stage 1.

Produce these evidence-based Stage 0 outputs after agreeing their location (proposed: `docs/audit/`): `PROJECT_AUDIT.md`, `FEATURE_STATUS_MATRIX.md`, `API_AND_DATABASE_INVENTORY.md` and `PRIORITIZED_ACTION_PLAN.md`. Do not create empty documents. No ZIP upload is needed for this working tree; request another source only if the team refers to a different repository/branch.

## Demo dataset requirements (Stage 1)

The repeatable local dataset must cover the planned demo, not only existing screens:

- Institution types: School, College, Institute, University and Multi-level University; include a multi-campus case and different hierarchy shapes.
- Platform roles: Super Admin, Reviewer and Support. Existing `admin`/`helpdesk` roles may be included only after their meaning is checked; do not silently equate them with proposed roles.
- Institution roles: IT Administrator, Principal/Registrar, HOD, Faculty, Examination Controller, Examination Staff, Student, Non-teaching Staff and Batch Coordinator.
- Multiple contexts: a user with multiple roles at one institution and a user with distinct memberships/roles at multiple institutions.
- States: applications at key review states; active/incomplete/suspended institutions; pending/active/revoked memberships; invitation states; setup progress; timetable draft/conflict/approved/published; exam/result review and published states; simulated notification success/failure.
- Workflows: onboarding and review; admin activation; hierarchy/permissions/setup; user invite/import/self-registration; academics; timetable/disruption; examinations/results; audit/reporting; and agreed lifecycle/subscription examples.

First document actual versus proposed MongoDB collections, ownership, identifiers, references, statuses, uniqueness and indexes. Implement only the minimum needed for accepted demo slices. Seed deterministically and idempotently in dependency order. Verify repeat seeding, relationship integrity and role/type/workflow coverage. Keep demo account secrets local-only and hashed by the API.

## Current repository layout (verified)

```text
Backend/nexus-campus-api/
  src/
    app.js, server.js
    config/       # environment validation
    db/           # MongoDB connection and indexes
    middleware/   # current authentication and role checks
    routes/       # Express API endpoints
    security/     # session/password helpers
  test/           # current Node.js tests

Frontend/nexus-campus-app/src/
  app/            # App.jsx and route composition
  config/         # editable public-site defaults and validation
  features/
    platform-admin/ auth/ batch-coordinator/ helpdesk/
    institute/ landing/ public/ student/ teacher/ timetable/
  shared/         # layouts, UI components, hooks, theme and utilities
```

This is the current folder structure. The current Super Admin pages have been moved from `features/admin` to `features/platform-admin`; route behavior is unchanged. The broader feature-oriented layout in the implementation plan remains a gradual destination, not a task to create all folders at once. Preserve current behavior and move one responsibility only when its workflow is migrated and verified.

## Current implementation facts and boundaries

- Public routes: `/`, `/terms`, `/privacy`, `/contact`, `/faq`.
- Platform routes: `/admin/login`, `/admin`, `/admin/content`.
- Institution routes: `/institute/register`, `/institutes/:slug/login`, `/institutes/:slug/portal`.
- Helpdesk route: `/helpdesk` (work in progress).
- Current API roles include `super_admin`, `admin`, `helpdesk`, `institute_admin`, `student`, `teacher`, `batch_coordinator`.
- Current approval creates an active institute and initial institute-admin account with temporary credentials. This is prototype behavior; the target plan requires independent verification and secure invitation/activation. Do not report the target flow as implemented before it is built and tested.
- Current student/teacher schedules, timetable import, syllabus progress, extra-class planning and leave workflows include sample/browser-local data; they are not all backed by MongoDB.
- Platform Reviewer, Platform Support, complete hierarchy/academic workflows, multi-membership context switching, full MFA and production integrations are future scope unless Stage 0 confirms otherwise.
- Public-site defaults and validation are in `src/config/siteConfig.json`, `siteConfig.js` and `siteConfigValidation.js`. Preserve `/admin/content` editing and its validation contract when changing public presentation.
- Workbook import uses `Classes`, `Exams` and `Students` sheets. Preserve first-row headers and template instructions unless a separately approved migration updates both importer and template.
- The shared role portal shell is `src/shared/components/layout/PortalLayout.jsx`; theme tokens are in `src/shared/theme.js`; route/view loading feedback is in `src/shared/components/layout/TransitionFeedback.jsx`.
- Prices, final payment terms, payment-provider claims and payment processing are not approved. Do not invent them.

## Implementation and review rules

- Follow the local-first stage order; agree each bounded task and acceptance criteria before implementation.
- Keep route/API/data contracts explicit. For unavailable API behavior, use isolated synthetic fixtures and mark the UI/feature matrix as simulated; never silently use mocks as success-shaped production data.
- Keep feature code in its owning feature. Use `shared` only for genuinely reusable UI/infrastructure; avoid importing another feature's private internals.
- The API is the authority for identity, membership, permission and tenant access. Frontend guards/navigation improve UX but are not security controls.
- On context switch/logout, clear or isolate tenant-bound state so prior institution data cannot render.
- Use existing lint/build/test commands first. Do not add dependencies or reorganize unrelated files without need and approval.
- Update directly related README/agent/feature docs when routes, API contracts, security behavior or local setup change.
- Review the diff for unrelated changes, generated output, `.env`, credentials and personal data.
- Do not push a branch or commit unless explicitly requested by the user.

## Local commands

Start a local MongoDB service before the API. From repository root, in separate terminals:

```powershell
# API terminal
Set-Location .\Backend\nexus-campus-api
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Set local-only values in .env, then:
npm run dev
```

```powershell
# Frontend terminal
Set-Location .\Frontend\nexus-campus-app
npm run dev
```

Checks:

```powershell
# Frontend directory
npm run lint
npm run build
```

```powershell
# API directory
npm test
```
