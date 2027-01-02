# Folder Structure and Migration Review

## Purpose and current scope

This document records the current repository structure, the limited migration performed on `sarthak_work`, and the recommended path toward the larger feature-oriented architecture in `NEXUS_CAMPUS_IMPLEMENTATION_PLAN.md`.

This is a structural slice, not the complete Stage 0 audit and not implementation of the future onboarding, verification, academic, examination or multi-institution workflows. Keep the existing local MongoDB → Express API → React/Vite boundary.

## Branch safety and comparison

- Work branch: `sarthak_work`, at `d405880` when this review began.
- Local `main`, `frontend` and `sarthak_work` all pointed to `d405880`; no branch-only code changes were present in those local refs.
- Created local backup branch `backup/sarthak-work-before-structure` at the same commit before changing paths.
- The backup is a Git branch, not a copied project folder. Keep it until the owner reviews and accepts this migration.

## Current physical structure

```text
Backend/nexus-campus-api/
  src/
    app.js, server.js
    config/       # runtime configuration
    db/           # MongoDB connection and indexes
    middleware/   # authentication and role checks
    routes/       # current HTTP endpoints and their handlers
    security/     # password, session and reset helpers
  test/           # current Node.js tests

Frontend/nexus-campus-app/src/
  app/            # application shell and route composition
  config/         # public-site defaults and validation
  features/
    auth/
    batch-coordinator/
    helpdesk/
    institute/
    landing/
    platform-admin/
    public/
    student/
    teacher/
    timetable/
  shared/         # layouts, components, hooks, theme and utilities
  main.jsx

docs/
  architecture/
    FOLDER_STRUCTURE_AND_MIGRATION_REVIEW.md
```

## Change made in this slice

Moved these three existing UI files from `src/features/admin/pages/` to `src/features/platform-admin/pages/`:

- `AdminContentPage.jsx`
- `AdminHomePage.jsx`
- `SuperAdminDashboardPage.jsx`

Updated the two corresponding imports in `src/app/App.jsx` and refreshed the root, frontend and agent documentation. The `/admin`, `/admin/content` and `/admin/login` routes, role checks, page behavior, API endpoints and database collections were not changed. `TransitionFeedback.jsx` remains in `shared` because its admin placeholder is part of route-wide loading feedback, not an admin-only page.

## Existing areas: retain, migrate later, or defer

| Existing area | Current responsibility | Decision |
| --- | --- | --- |
| `app/` | Route composition, startup-level providers, global theme/content loading | Keep current entry points. Split router/providers/layouts only when a focused app-shell task requires it. |
| `features/platform-admin/` | Current Super Admin dashboard and public-site content editor | The existing admin slice is now under its target ownership. Reviewer, support, verification and institution-governance screens remain future work. |
| `features/auth/` | Login, session context, protected-route UX and auth API calls | Keep in place until the identity/session workflow is audited and migrated as a complete slice. |
| `features/institute/` | Registration, institution portal/dashboard, account management and coordinator leave inbox | Do not bulk-rename. Later split only when gateway, setup and membership workflows are implemented and independently testable. |
| `features/landing/`, `features/public/` | Landing page and public information pages | Retain; current ownership is clear. |
| `features/student/`, `features/teacher/`, `features/batch-coordinator/` | Current role workspaces and demo workflows | Retain. Clearly mark browser-local/sample behavior; migrate each workflow only with a defined API contract. |
| `features/timetable/` | Workbook import, validation/mapping and institute-scoped browser storage | Retain the demo importer. A production scheduling engine is a separate feature and must not silently replace this behavior. |
| `features/helpdesk/` | Work-in-progress route | Retain until product scope and requirements are approved. |
| `shared/` | Reusable portal shell, layout/UI, theme, transition feedback and utilities | Retain. Do not move role-specific policy or business logic here. |
| API `routes/` | Current Express endpoints; many handlers access MongoDB collections directly | Retain for now. Move business logic into module services only alongside tests and a bounded workflow migration. |
| API `db/`, `middleware/`, `security/`, `config/` | Current infrastructure boundaries | Retain. Production database changes, tenant isolation and authentication hardening remain separate approved work. |

## Target areas to introduce when implementation starts

Do not create empty directories just to make the tree resemble the full roadmap. Add a directory together with its first real implementation and tests:

- Frontend `features/institution-gateway/`: registration, application tracking and activation UI, when those workflows replace the prototype registration flow.
- Frontend `features/institution-setup/`: profile, hierarchy, roles/permissions, academic structure and resources, as those setup screens are delivered.
- Frontend `features/memberships/`: invitations, self-registration, verification and user management, when API contracts and approval actors are agreed.
- Frontend `features/academics/`, `features/examinations/`, `features/reports/` and `features/notifications/`: create per accepted delivery slice, not as placeholders.
- Frontend `shared/api/`: introduce a shared HTTP client when consolidating API behavior; keep endpoint operations owned by each feature.
- Backend `modules/`: add bounded domain modules (applications, institutions, memberships, hierarchy, academics, timetable, examinations, audit/notifications) when corresponding backend services and tests exist. Keep route handlers thin as they are migrated.
- Tests: keep focused tests near an agreed feature or in the existing API `test/` convention; add integration or end-to-end structure only when the test strategy is selected.
- `docs/audit/`: create Stage 0 inventory documents when the audit is performed and its evidence is ready. Do not create empty audit documents.

## Work that remains required before larger restructuring

1. Complete the Stage 0 evidence-based inventory: routes/guards, API operations, storage keys, role behavior, data ownership, tests and startup assumptions.
2. Trace current registration/approval and one API-backed workflow end-to-end; document actual behavior separately from target behavior.
3. Confirm feature/API ownership and approval states before splitting the mixed `features/institute` area.
4. Define and test API contracts before moving frontend screens from local/demo state to API-backed state.
5. Add an isolated migration per workflow; update imports, route maps and related docs, then run lint, build and relevant tests.
6. Leave production database selection and migrations pending until the team provides and approves the real database.

## Validation for this structural slice

- Frontend lint: passed.
- Frontend production build: passed.
- API tests: passed (5 tests).
