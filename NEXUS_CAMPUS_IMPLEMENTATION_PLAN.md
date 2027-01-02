# NEXUS CAMPUS Platform Implementation Plan

## Purpose

This is the delivery roadmap for evolving the current Nexus Campus prototype into a secure, multi-institution platform. It combines the institution onboarding and post-onboarding workflows with the multi-tenant and frontend proposals supplied by the team. It is intended to guide execution: each phase below identifies the order of work, owners/interfaces, dependencies, concrete outputs, and acceptance gates.

This document is a plan, not evidence that a listed feature is implemented. Requirements described as recommendations remain subject to team-lead approval and the decision gates below.

## Product outcome

Deliver one centrally governed NEXUS CAMPUS service that can onboard and operate many independent institutions. Each institution can configure its own hierarchy, permissions, academic structure, users, timetable and examinations without accessing another institution's records. Platform personnel govern onboarding, institution lifecycle, subscriptions and platform health without taking over daily institutional administration.

### Success criteria

- A public visitor can register an institution, nominate its first IT Administrator, receive a reference, and track the application without obtaining institutional portal access.
- The institution and nominee are independently verified; a reviewer cannot make the final approval for their own case.
- Institution approval and IT Administrator activation are distinct, auditable steps. Only an approved institution with an activated, verified administrator can enter its tenant portal.
- Platform and institutional roles are separately provisioned, least-privileged, and enforced by the API on every protected operation.
- A user can hold approved memberships at multiple institutions, but can access only the active institution and role context authorized by the server.
- Setup is progressive: the first IT Administrator can enter the portal before all hierarchy, people and academic records have been configured.
- Configuration, membership, lifecycle and operational changes are traceable, and important configurations preserve history.
- Timetable, disruption and examination features are only represented as operational when their backend behavior, authorization and tests are complete.
- Public, platform and institutional screens use a unified responsive and accessible design system while retaining layouts and navigation appropriate to each audience.
- Users with multiple approved institution memberships or roles can switch only among server-authorized contexts; switching cannot reuse data cached from a prior context.
- Important screens handle loading, empty, validation, success, permission-denied, network-error and recovery states; API failures are not silently displayed as empty data.
- Existing public pages, content editing, authentication and role workspaces remain functional during incremental migration unless a change explicitly replaces them.

## Repository baseline and constraints

The repository is a monorepo with a React/Vite frontend at `Frontend/nexus-campus-app` and a temporary Express/MongoDB API at `Backend/nexus-campus-api`. The frontend already has public pages, an institution application form, platform super-admin pages, institute-scoped login/portals and student, teacher and coordinator demo workspaces. The API currently has basic application submission, single-step super-admin approval, account creation, login, and institute-scoped user management. The near-term implementation priority is the frontend; keep the backend deliberately small and use it to serve the frontend and persist synthetic development/test data in local MongoDB until the team supplies and approves the actual database.

Important gaps between the prototype and target:

- The current application form collects a small set of contact details, not the full institution/legal/structure application or a separately evidenced administrator nomination.
- Current approval creates an active institute and an initial admin with a temporary password. Replace this with final approval followed by a secure invitation and explicit activation.
- Current roles and dashboards do not yet implement the full platform reviewer/support model, institutional hierarchy, approval routing, MFA, academic administration, or production operations.
- Current timetable, leave, syllabus and roster behavior includes browser-local demo data; it is not a multi-tenant production backend.
- Current API uses MongoDB and already reads `MONGODB_URI`, creates indexes and seeds a local Super Admin. Use this existing MongoDB path for local development and integration testing. The supplied multi-institution proposal mentions shared PostgreSQL, but that is not an approved near-term implementation decision; production database selection and migration remain for team-lead review.
- The current API and frontend are JavaScript/JSX. Do not convert the entire application to TypeScript or replace the backend framework as part of a folder cleanup; decide per approved ADR and migrate incrementally.

Preserve working behavior that is outside an approved migration slice. Do not present sample/demo data as real institution data or describe incomplete modules as production-ready.

### Near-term working baseline — frontend first, local MongoDB for testing

Until the team provides the actual database connection and approves its use, execute feature work against this local-only development path:

1. The **browser/frontend talks only to the Express API** using the existing relative `/api` requests. The Vite development proxy currently forwards `/api` to `http://127.0.0.1:4000`.
2. The **Express API is the only application component that connects to MongoDB**. Local development uses the existing `MONGODB_URI` configuration, with the default example URI `mongodb://127.0.0.1:27017/nexus_campus_dev`.
3. A developer starts a local MongoDB service/approved local Mongo instance, configures the API's ignored `Backend/nexus-campus-api/.env` from `.env.example`, then runs the API and frontend using their existing `npm run dev` scripts. The API listens on port `4000`; Vite proxies `/api` to it.
4. Local API startup currently creates required indexes and seeds a Super Admin from `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD`. Use only synthetic test identities and a locally generated `SESSION_SECRET` of at least 32 characters. Keep `.env` out of Git; commit only safe placeholder values in `.env.example`.
5. Use the local database for development and integration tests only. Do not point it at a production/third-party database, store real applicant/student records there, or treat local seeded records as production data. Database reset/seed utilities must be explicit, local-only and guarded against accidentally targeting a supplied/shared database.
6. Build frontend screens and workflows against stable API contracts. Where an endpoint is not ready, use isolated synthetic fixtures/mock services with an explicit mock indicator; later replace the mock with the API without changing the user-facing behavior unnecessarily.
7. The frontend must **never** connect directly to MongoDB, receive a MongoDB URI, or contain database credentials in `VITE_*` variables or browser bundles. If the team supplies a database connection, configure it on the backend through the approved secret/configuration mechanism and preserve the frontend-to-API boundary.
8. Do not implement a PostgreSQL migration, cloud database connection, production seed, Docker setup or new database infrastructure as part of the frontend-first baseline unless the team lead specifically approves that work. The current local MongoDB setup is a test bridge, not a decision about production persistence or production tenant-isolation controls.

When the real database is provided, backend owners will confirm the database type/version, environment, credential delivery, network access, schema/migration ownership, backups, data classification and tenant-isolation requirements. They then implement/configure the API data layer, validate it in a non-production environment using synthetic records, run integration and isolation tests, and only then allow the frontend to use the same approved API contracts against that environment. Do not expose the connection details to the frontend team or commit them.

Local developer startup sequence (PowerShell; start the MongoDB service first, and do not overwrite an existing local `.env`).

**Terminal 1 — API, from the repository root:**

```powershell
Set-Location .\Backend\nexus-campus-api
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Edit .env with local-only credentials and a generated SESSION_SECRET (32+ characters).
npm run dev
```

**Terminal 2 — frontend, from the repository root:**

```powershell
Set-Location .\Frontend\nexus-campus-app
npm run dev
```

The frontend uses its existing `/api` Vite proxy to reach the local API. Local `.env` files are ignored by the repository; confirm `git status` before changes are shared. Keep the frontend test fixtures synthetic and the local database disposable, but do not add an automatic destructive database reset to normal startup.

### Immediate implementation sequence while the actual database is pending

The agreed local-first Stage 0–9 sequence below controls near-term work. Start with audit and review findings before behavior refactors or seed/reset scripts. A specifically approved, bounded structural move may preserve behavior before the full audit is complete, but it must be backed up, tested and documented; it does not waive the Stage 0 review. The broader platform capability roadmap later in this document describes the destination, not permission to skip the agreed stages.

### Agreed starting decisions and team-lead review

The user has agreed to use these as the working baseline for the next implementation steps:

- [x] Begin with a project audit; do not change source code, restructure folders or create seed/reset tooling before the findings are reviewed.
- [x] Prioritize frontend workflows, responsive layouts, accessibility and API integration over broad backend/domain rewrites.
- [x] Until the actual database is supplied, use only the existing backend's local MongoDB connection for synthetic development and testing.
- [x] Keep frontend data access behind the API; the browser must never connect directly to a database.
- [x] Define demo coverage for all major platform roles, institution types and core workflows, not only the features already present in the prototype.
- [x] Keep backend work limited to the existing local API and the minimum persistence/operations needed to make agreed frontend workflows demonstrable.
- [x] Keep production database selection and migration pending until the team identifies and approves the actual database and integration scope.

These are agreed working decisions from the current conversation, not proof of team-lead approval or production readiness. Submit them to the team lead for confirmation, including who supplies the actual database, how credentials are delivered, the target environment, integration owner and when that connection becomes available. Record any change in the team's decision tracker and this plan.

### Backend architecture provenance check

The current working tree has been inspected for the reported FastAPI/PostgreSQL alternative. The repository's root `README.md`, `agent.md`, backend package manifest and API source identify the current implementation as React/Vite plus Express/MongoDB. A repository search found PostgreSQL only in this implementation plan; it did not find a FastAPI, SQLAlchemy or Alembic backend implementation. Therefore:

- Treat the FastAPI/PostgreSQL description in the supplied discussion as an unverified reference to another document/repository until the team lead provides its exact path, branch or source.
- Do not combine FastAPI/PostgreSQL assumptions with the current Express/MongoDB development API.
- If a separate architecture document is identified during Stage 0, record it as a proposal and compare it with the actual source; do not silently switch stacks.
- No project ZIP upload is needed to begin the audit of this current working tree. If the team refers to another repository or branch, ask for that specific source or access before including it in the audit.

### Required baseline audit before structural changes

Stage 0 must produce an evidence-based inventory of the actual repository. Do not infer the current application from the target architecture in this plan.

Audit and record:

| Area | What to inspect and record | Current known entry points |
| --- | --- | --- |
| Routes | Public, admin, institution, helpdesk, redirects, guards and fallback routes; access roles and current behavior. | `Frontend/nexus-campus-app/src/app/App.jsx` |
| Components and layouts | Shared vs feature-specific components, navigation, loading layouts, dialogs, forms and tables. | `src/shared/components`, `src/features/*` |
| Authentication | Login request/response, cookie/session restoration, logout, role assignment and route enforcement. | `src/features/auth`, API `src/security` and `src/middleware` |
| API integration | Request paths, payloads, response shapes, errors, credentials and feature ownership. Trace at least one path end-to-end. | `src/features/*/services`, `Backend/nexus-campus-api/src/routes` |
| State and persistence | React state/context, URL state, browser storage, API data and cache behavior. Identify every local-storage key and its institute scoping. | Auth context and timetable/teacher/coordinator stores |
| Forms and files | Form validation, submission lifecycle, duplicate-submit handling and any current file handling. | Registration and timetable import |
| Styles and themes | Global CSS, theme tokens, component styles, dark mode and responsive conventions. | `src/index.css`, `src/shared/theme.js`, shared layouts |
| Dependencies and scripts | Existing package scripts and installed tools; identify actual use before recommending additions. | Frontend/API `package.json` |
| Tests and demo behavior | Existing unit/API tests, gaps, mock data and browser-local demo features. | API `test/`, frontend data modules and local stores |
| Deployment and configuration | Base path, API origin, environment variables, secrets handling, CI and current deployment boundaries. | Vite config, `.github/workflows`, API config |

Execute the audit in this order: inspect source tree and manifests; enumerate routes; trace sign-in through session restore and a guarded page; trace one application or institute API operation from component to route to database; identify permission decisions on both client and server; enumerate demo/local-storage behavior; inspect current tests and deployment. For every existing route or major feature, classify it `retain`, `refactor`, `migrate`, `replace` or `defer`, with the reason and regression check.

Stage 0 should produce the following reviewable outputs, using the requested names and a location agreed with the team lead (proposed: `docs/audit/`). Create them only after collecting actual evidence; do not create empty placeholders:

- `PROJECT_AUDIT.md` — repository, dependency, route, frontend, backend, MongoDB, authentication, testing and development findings.
- `FEATURE_STATUS_MATRIX.md` — each requested feature classified as working, partial, demo/simulated, missing, blocked or out of scope, with evidence and next action.
- `API_AND_DATABASE_INVENTORY.md` — existing API operations, request/response shape, MongoDB collections/indexes/relationships/seeds, local configuration and data gaps.
- `PRIORITIZED_ACTION_PLAN.md` — proposed next tasks, order, dependencies, risk, scope boundary and acceptance criteria for team discussion.

The earlier proposed `docs/architecture/*_INVENTORY.md` files may be folded into these four deliverables or added later only if the team finds a distinct need. Stage 0 is not complete until the findings are reviewed and the next stage is agreed.

## Agreed local-first delivery stages

This is the immediate implementation order agreed for the local demonstration. It is distinct from the long-term target capability phases below. Work one stage at a time: review the previous stage's evidence and agree the next bounded scope before making the corresponding code changes.

| Stage | Work | Required exit condition |
| --- | --- | --- |
| 0. Project audit | Inspect the actual repository, frontend, local API/MongoDB, roles, workflows, tests and startup; prepare the four audit documents. | Evidence-based baseline and prioritized gaps are reviewed; the team agrees Stage 1 scope. No source restructuring or feature implementation in this stage. |
| 1. Demo-data foundation | Define collections/references, synthetic accounts, institution scenarios, core-workflow states, seed and safe reset behavior. | Repeatable local data covers all major demo roles, institution types and agreed workflows; integrity and coverage checks pass. |
| 2. Frontend foundation | Agree route/layout/component/style/API patterns and improve incrementally from the audit. | Reusable, responsive, accessible foundation supports public, platform and institution screens without breaking current routes. |
| 3. Identity and context | Connect demo sign-in to the local API; resolve role/membership context and institution/role switching. | Seeded accounts reach only their assigned demo context; switches do not expose previous tenant data. Simulation is labelled. |
| 4. Platform administration | Build onboarding, verification, review, approval, institution directory and lifecycle demonstrations. | A synthetic institution can move through the central workflow with visible status/history and correct role actions. |
| 5. Institution administration | Build profile, campuses, hierarchy, permissions, academic structure, resources and memberships. | Each institution admin can configure its own synthetic institution; setup status reflects stored data. |
| 6. Academic workflows | Build and connect student, faculty, class, subject, assignment, academic session and timetable demonstration flows. | Cross-role academic data is coherent; schedule draft/conflict/approval/published states are distinguishable. |
| 7. Examinations and supporting workflows | Build exams, eligibility, duties, attendance, marks/results, notifications, reports, audit and agreed lifecycle examples. | End-to-end synthetic scenarios reach authorized results; simulated external services are explicitly identified. |
| 8. Validation and refinement | Test role/type/workflow combinations, tenant boundaries, data integrity, error states, accessibility and reproducibility. | Reliable local demo, passing agreed checks and current feature-status/known-limitations documentation. |
| 9. Future backend transition | Integrate the actual database only when supplied and approved; keep the frontend talking to the API. | Approved configuration/migration/test/rollback evidence exists; no database-specific frontend changes or demo-data promotion by default. |

### Stage 0 — Audit and review before implementation

Perform the audit checklist above against the current working tree. Trace existing behavior rather than relying solely on this plan or earlier summaries. Record which findings are verified, inferred or still unknown. Do not edit application source, reorganize folders, create the Stage 1 seed/reset tooling or claim features complete during this stage. The only Stage 0 changes are the agreed audit deliverables after the review.

The audit review should end with: (1) a verified stack and startup path; (2) a route/feature status matrix; (3) an API and actual MongoDB inventory; (4) a list of security/data/demo limitations; and (5) a prioritized, bounded Stage 1 task list. Review the proposed findings with the user/team lead before implementation.

### Stage 1 — Demo-data foundation for every role, institution type and core workflow

This is a synthetic local demonstration dataset, not a production schema. Stage 0 first identifies the collections and indexes actually used; Stage 1 agrees only the minimum additional data shapes needed to support the agreed workflows. Avoid creating unused collections or an entire future backend model prematurely.

**Institution coverage**

- Include School, College, Institute, University and Multi-level University examples.
- Include at least one multi-campus institution and materially different school/college/university hierarchy examples.
- Include institutions in active, incomplete setup, suspended and reactivation-pending states.
- Include applications in submitted, verification-in-progress, needs-information, approval-pending, approved and rejected states, plus a separately represented nominee activation state.

**Platform demo accounts/roles**

- Platform Super Admin.
- Platform Reviewer with assigned and unassigned case examples.
- Platform Support with limited support-only access.
- Retain current `admin` and `helpdesk` demo roles only if Stage 0 confirms their intended meaning; do not silently equate legacy role labels with new proposed roles.

**Institution memberships/roles**

- IT Administrator.
- Principal/Registrar.
- HOD.
- Faculty.
- Examination Controller and Examination Staff.
- Student.
- Non-teaching Staff.
- Batch Coordinator.

Include a person with multiple approved roles at one institution and a person with distinct roles/memberships at two institutions. Seed active, pending, invited, revoked and inactive memberships as needed to exercise their corresponding UI states. Every record should use synthetic names, addresses, emails and identifiers.

**Workflow scenarios represented by data**

- Application submission, tracking, institutional existence/recognition/affiliation checks, independent nominee authorization, reviewer findings, request-information, hold, recommendation and final decision.
- Tenant provisioning/activation and first-admin invite state.
- Profile/hierarchy/permission setup, approval/version history and setup-progress states.
- Staff/student invitation, self-registration, import preview with mixed valid/invalid rows, duplicate-review cases and membership approval.
- Academic session/calendar, departments/programmes/courses/classes/sections/semesters/batches/subjects, student enrollment and faculty assignments.
- Timetable input, queued/running/failed generation job, feasible schedule, conflict/infeasible schedule, review, approval, publication and superseded history.
- Disruption/absence, alternative timetable proposal, approval and notification.
- Examination session, eligibility, room/invigilation allocation, attendance, marks, grading validation, result approval/publication and history.
- Notification success/failure examples (simulated unless a provider is connected), audit events, informational subscription state, suspension/reactivation and administrator replacement.

**Collection and relationship work**

1. In `API_AND_DATABASE_INVENTORY.md`, record actual collections/indexes separately from proposed demo-domain collections. Proposed domains may include users/platform assignments, applications, institutions/memberships, hierarchy, academics, timetable, examinations/results, audit and notifications; use existing project names/conventions where possible.
2. For each collection required by the demo, write purpose, owner (`platform` or institution), identifier/reference fields, status values, uniqueness rules and minimum indexes. State how a record is scoped to its institution and which references must point to records in the same institution.
3. Build an idempotent local seed operation that upserts deterministic synthetic records in dependency order. Running the seed repeatedly must not duplicate users, institutions, applications, memberships or workflow history.
4. Build a reset operation only if the team agrees it is needed. It must be explicit, never run during normal API startup, refuse non-local/non-demo database URIs, require an explicit confirmation and leave `.env` untouched.
5. Keep demo credentials local-only, configurable outside source, hashed in MongoDB and documented in a non-committed developer handoff. Do not put passwords/tokens in source, plan, screenshots or committed seed JSON.
6. Verify fixture counts, reference integrity, unique indexes, role/type/workflow matrix coverage and login-to-context behavior after seed. Keep an empty/first-run state fixture as well as populated states.

**Stage 1 exit checks:** seed twice and compare counts/identities; reset only a deliberately named local demo database and verify a fresh seed restores it; reject a reset attempt for any other URI; verify each demo account's expected role/membership; query each institution's sample records and confirm no cross-institution references.

### Stages 2–9 — Incremental frontend implementation and verification

For each stage, use the detailed feature workflows and phase playbook later in this plan, but follow this local order:

- **Stage 2:** audit existing routes/layouts first; agree public, platform and institution shell composition; build only shared design tokens, navigation, form controls, status, table and loading/error/empty primitives needed by the first accepted screens; retain the content editor and current route behavior.
- **Stage 3:** integrate local demo login and server-returned assignments; add institution and role selection, active-context display, permission-aware navigation and context clearing on switch/logout. If an API contract is not available, use clearly labelled fixture mode and track the missing endpoint.
- **Stage 4:** implement platform application queue and verification/review/final-decision, institution directory/detail, activation status and lifecycle UI. Keep applicant-visible data separate from internal reviewer notes and mark unimplemented notifications as simulated.
- **Stage 5:** implement institution profile, campus/hierarchy editor, role/permission display, academic-structure setup, resources and delegated setup status. Calculate progress from local API data, not a hardcoded percentage.
- **Stage 6:** connect student/faculty/class/subject/session data and academic planning. Show timetable job, validation, conflict and approval states. Label solver output as simulated unless a real tested solver is connected.
- **Stage 7:** build examinations/results and supporting reports/notifications/audit/subscription examples. Show role-appropriate data; do not claim email, payment, verification integrations or production reporting unless implemented.
- **Stage 8:** execute the complete seeded role × institution × workflow matrix; fix data leaks/authorization, broken critical flows, integrity/reseed problems, error/recovery gaps, accessibility/responsive issues, then visual refinements. Update the feature matrix with tested evidence and remaining simulation.
- **Stage 9:** when the team supplies the actual database, implement its backend connection/migration in a separate reviewed task; run non-production contract, relationship, tenant isolation, backup/restore and rollback tests; point the frontend at the approved API environment only after sign-off. Never promote local demo records by default.

The local demo demonstrates workflow behavior, not production-grade authentication, authorization, privacy, security, notifications or service availability. Label mocked/simulated controls in the UI and feature matrix; before any real external exposure, complete the production security and operational gates later in this plan.

## Agreed product rules to carry through implementation

1. **One shared platform, separate institution tenants.** No per-institution application/database fork. Tenant context comes from authenticated membership and is checked server-side; a route slug or frontend selector is never authority.
2. **No access before approval and activation.** Submission, verification, platform approval, tenant provisioning, invitation and administrator activation are separate state transitions.
3. **Independent decisions.** The applicant cannot confirm their own administrator nomination. A reviewer can recommend a decision; an authorized Platform Super Admin (or formally delegated authority) makes the final institution decision. Self-approval and conflicts of interest are prohibited.
4. **Three different approvals stay distinct:** institution admission, initial administrator authorization/activation, and institutional configuration approval.
5. **Platform and institution duties stay separate.** Platform Support, Reviewer and Super Admin are platform roles. IT Administrator, Principal/Registrar, HOD, Faculty, Examination roles, Student and other staff are institution memberships/roles. Platform staff receive no routine access to private academic records.
6. **Institution structures are configurable.** Do not impose one hierarchy on schools, colleges, institutes, universities and multi-level universities. A designation is not itself a permission.
7. **Progressive onboarding.** Allow the institution to use its portal while it completes setup; gate only features whose approved prerequisites are missing.
8. **History and accountability.** Version sensitive configuration, preserve decision and audit history, and distinguish suspension from closure. Never silently overwrite historical academic or organizational state.
9. **Safe scale-out.** Use queues/background workers for long-running imports, verification and scheduling when justified; add capacity based on observed workload, not one database/server per institution by default.
10. **No invented commercial or regulatory promises.** Prices, payment provider behavior, official verification integrations, retention periods and legal requirements must be confirmed before implementation.

## Architecture decision gates

Resolve these with the team lead before building dependent production features. Record outcomes as short Architecture Decision Records (ADRs) under a documentation location agreed by the team.

| Decision | Proposal to evaluate | Required outcome |
| --- | --- | --- |
| Local development persistence | Current Express API uses MongoDB through `MONGODB_URI`, creates indexes and seeds a local Super Admin. | Use local MongoDB and synthetic records for backend-supported frontend development/testing; document startup, safe seed/reset behavior and test boundaries. This is the interim dev setup only. |
| Production persistence and tenant isolation | The supplied proposal recommends shared PostgreSQL/RLS/composite references, but the actual production database has not been supplied or approved. | Keep production DB choice pending. Team lead identifies the actual target and owner; then approve tenant controls, schema/migration, backup/restore, secrets and isolation tests. Do not migrate or connect to an assumed database. |
| Identity and sessions | Per-user identity with separately approved platform roles and institution memberships; secure invitation, MFA, session revocation and role-context switching. | Confirm identity model, cookie/token lifecycle, MFA mechanism, recovery and multi-institution account linking. |
| Verification and evidence | Automated checks only where authorized sources/providers exist; otherwise evidence-based manual exception workflow. | Approve evidence requirements, reviewer authority, retention, storage location, access rules and provider integrations. |
| Notifications | Applicant/admin status updates, activation invitations, setup tasks and renewal notices. | Select email/SMS channels and providers, templates, retry/dead-letter policy and delivery audit requirements. |
| Documents and privacy | Identity, legal and nomination documents are sensitive. | Confirm encrypted storage, malware scanning, signed access, retention/deletion/export policy and privacy/legal review. |
| Subscription and billing | Central plan/entitlement management; payment failure must not immediately erase data. | Confirm plans, grace periods, restrictions, payment processor and financial/legal requirements before displaying or processing payments. |
| Deployment and tenancy scale | Shared service with isolated tenants; worker/queue, caching and monitoring only as needed. | Confirm environments, secrets management, deployment topology, recovery objectives, scaling and operational ownership. |
| Compatibility and rollout | Existing routes, accounts, applications and local demo data exist. | Define API/version compatibility, data migration, legacy-route redirects, feature flags and rollback criteria. |
| Frontend routing | Existing router has public routes, `/admin/*`, `/institute/register` and `/institutes/:slug/*`. | Approve canonical route groups, layouts, guard behavior, legacy redirects and direct-link/deep-link behavior. |
| Frontend server state | Current features use local component/context state and some browser-local stores. | Decide whether current mechanisms are sufficient or adopt a server-state/query library; define cache invalidation and tenant context boundaries. |
| Forms and validation | Current forms use direct React state/FormData and browser validation. | Decide shared schema/form patterns; backend remains authoritative regardless of selected frontend library. |
| Design system | Shared theme tokens and reusable layouts already exist. | Ratify typography, semantic colors, spacing, controls, status patterns, contrast and accessibility target before broad redesign. |
| API contract and errors | Existing API exposes feature routes with Express JSON responses. | Agree error shape/codes, pagination, cancellation, versioning and session-expiry behavior; keep client error mapping centralized. |
| Academic sessions | Current demo data is not a versioned academic-session system. | Define session states, promotion/mapping rules, approvals, effective dates, history and rollback/superseding behavior. |

Where an ADR is needed, include: problem, existing behavior, alternatives, chosen option, rationale, consequences, migration plan, security/privacy impact, owner and approval status. Recommended ADR set: local development database/testing policy; production database/tenant isolation; identity/session lifecycle; user/membership model; route architecture; server-state strategy; forms/validation; design system; API contract; evidence/document handling; academic-session transition. Mark a decision approved only after the responsible owner signs it off. The local MongoDB baseline is the proposed interim workflow; production persistence remains pending.

## End-to-end workflow and state model

### Institution application

Provide an Institution Gateway with **Register Institution** and **Institution Login**. Registration collects:

- Official name, type, establishment year, address/location, state, district, PIN, official contacts and optional website.
- Recognition/registration number, legal status, affiliation and recognizing authority where applicable, plus supporting evidence. Model existence, legal recognition and affiliation as separate checks; requirements vary by institution type.
- Overview of campuses, departments/units, approximate student/staff counts and existing administration. This is an intake summary, not the final hierarchy.
- Nominated first IT Administrator's name, institutional designation/department, verified contact, identity evidence and institutional authorization/nomination evidence.
- Applicant consent/attestation, privacy notice and submission metadata.

Validate on both client and server. Save drafts only if secure draft handling and retention are agreed. On submit, issue an unguessable application reference and a separate tracking credential/link; tracking must not grant tenant or admin access. Protect document upload and tracking endpoints against enumeration, abuse and unauthorized disclosure.

Use an explicit, auditable state machine. Baseline states: `draft`, `submitted`, `verification_in_progress`, `needs_information`, `verification_completed`, `approval_pending`, `approved`, `rejected`, `on_hold`. Define valid transitions, actor permissions, required reason/evidence, notifications and timestamps for every transition. Do not overload the state with invitation or tenant-operational status; track those independently.

### Verification and platform decision

1. Run configured identity, contact, existence, recognition, affiliation, duplicate and administrator-association checks.
2. Assign cases to available reviewers using workload, expertise/region where configured, availability and conflict-of-interest checks. Assignment can be manual initially; automation must be deterministic and auditable.
3. Reviewer records evidence/findings and may recommend approval/rejection, request information or place the case on hold. Automated verification results are evidence, not an approval.
4. An authorized Super Admin/delegate makes the final decision, with reason and actor recorded. Require separation of duties and prevent self-review/self-approval.
5. Approval provisions an inactive/awaiting-activation tenant and issues a single-use, expiring invitation to the separately verified nominee. No password is generated, displayed or sent as a reusable credential.
6. The nominee confirms contact, sets a password, enrolls MFA, accepts responsibilities and activates. Only then create/activate the initial institution membership and IT Administrator assignment.
7. Rejection, hold, request-for-information, expiry, invitation revocation and reissue paths must be explicit and recoverable.

### First login and institution setup

On first login, show a setup dashboard, not an empty workspace. Include institution profile; hierarchy; roles/permissions; academic structure; faculty/staff; student records; timetable resources; and completion status. Show what is available, blocked, awaiting approval or delegated. Permit delegation to authorized institution members. Sensitive changes follow their configured approval workflow. Setup progress must not become a hard prerequisite for secure portal access.

### Operations and lifecycle

- **Membership provisioning:** institution-admin/coordinator bulk import (CSV/XLSX first; PDF extraction only after privacy, accuracy and correction UX are accepted) or self-registration. Validate, preview, deduplicate, batch, report row-level errors, assign authorized verifiers and issue individual invitations. Platform approval is not required for each student/staff membership unless policy specifically says otherwise.
- **Role context:** resolve active memberships and permissions from the server after sign-in. Multi-role and multi-institution selection is allowed only among approved active assignments; switch context through a server-validated action and audit privileged switches.
- **Academic configuration:** version academic years/terms, campuses, departments, programmes, courses, classes, sections, semesters, batches, subjects, groups and faculty assignments. Validate institution-local references and preserve historical versions.
- **Resources and schedules:** configure rooms/labs, capacity/equipment, working days, periods, breaks and availability. A backend scheduling job consumes validated tenant-scoped inputs; show progress, infeasibility and conflicts; independently validate hard constraints; require authorized review/approval before publishing.
- **Disruption repair:** capture absence/disruption, identify affected classes, propose alternatives, validate constraints/workload, require approval, then publish. Never silently publish conflicts.
- **Examinations:** sessions, eligibility, timetable, room and invigilator assignment, attendance, marks, grading, result approval and publication. Apply appropriate role and separation-of-duty rules; publish only after approval.
- **Audit/reporting:** role-scoped activity, institution reports, platform-level aggregate health and governance reports. Platform observability must not expose unnecessary academic PII.
- **Lifecycle:** subscriptions/entitlements, renewals, grace/restriction policy, institution suspension/reactivation, IT Administrator replacement, closure, archival/export and retention. Revocation must preserve records and historical attribution.

## Folder and ownership plan

Keep the current monorepo and evolve it feature by feature. The following is a target ownership map, not an instruction to move every file at once.

The backend tree below describes possible long-term ownership boundaries. It is not the near-term backend build list: until the actual database and production scope are supplied, retain the current Express API and add only the local MongoDB configuration, synthetic data and minimum API operations required to exercise the frontend. Do not create empty domain modules or build the entire backend architecture ahead of the approved frontend slices.

```text
Backend/nexus-campus-api/
  src/
    app.js, server.js
    config/                 # environment and validated runtime config
    db/                     # connection, migrations/indexes, transaction helpers
    middleware/             # auth, permission, tenant, validation, rate limits
    security/               # sessions, MFA, invitations, password/recovery
    modules/
      applications/          # registration, tracking, verification, review
      institutions/          # tenant provisioning, profile, lifecycle
      platform-users/        # platform roles and assignments
      memberships/           # institutional users, invitations, role contexts
      hierarchy/             # org units, designations, reporting, approvals
      academics/              # academic structure and assignments
      imports/                # preview, validation, batch processing
      timetable/              # scheduling jobs, validation, publication
      examinations/           # exams, duties, marks, approval, results
      subscriptions/          # plans, entitlements, renewals
      audit/notifications/     # cross-cutting records and delivery
    workers/                 # idempotent background jobs
  test/                       # unit, API integration, tenant-isolation suites
  migrations/                 # only if the chosen DB/tooling uses this location

Frontend/nexus-campus-app/src/
  app/                        # router, providers, layouts, route guards
  config/                     # validated editable public-site defaults
  features/
    public/
    institution-gateway/      # register/login/tracking/activation (incremental split)
    platform-admin/           # reviewer, support, super-admin
    institution-setup/        # profile, hierarchy, permissions, setup progress
    memberships/              # invites, import, self-registration, verification
    academics/
    timetable/
    examinations/
    reports/
    student/, teacher/, batch-coordinator/
  shared/                     # accessible UI, layouts, API client, auth, theme
  test/                       # colocated focused tests or agreed shared test location
```

### Folder migration rules

- Keep current `features/institute`, `features/platform-admin`, `features/auth` and `features/timetable` working while extracting a feature. The existing Super Admin pages were moved from `features/admin` to `features/platform-admin` as one bounded structural slice; routes and behavior were preserved. Rename or split other areas only when their matching workflows are migrated and the move has a focused diff.
- Keep API route handlers thin as new services are introduced; centralize shared tenant/permission checks and input validation. Do not create separate duplicate business logic in UI and API.
- Give each feature ownership of its screens, API client/service, schemas/types and focused tests. Place genuinely reusable elements in `shared`; avoid a generic abstraction for one consumer.
- Maintain one documented API contract and role/permission vocabulary shared across frontend and backend.
- Keep secrets, uploaded evidence and generated production data out of source control. Do not add environment files, live exports or credentials to documentation.
- Update feature-level docs and route maps when routes or contracts change. Do not claim a target folder exists until it has been created.

### Frontend architecture, ownership and dependency rules

The frontend target is a feature-oriented React application, not a collection of unrelated role-specific applications. Use the existing React/Vite/React Router/Tailwind stack unless an ADR approves a change. The tree below is a destination map; create folders when a feature starts rather than generating empty placeholders.

```text
Frontend/nexus-campus-app/src/
  app/
    bootstrap/             # application startup
    router/                # route definitions and route-level composition
    providers/             # auth, theme and approved server-state providers
    layouts/               # public, platform, institution and role shells
    guards/                # authentication and permission-aware route UX
    error-boundaries/
  config/                  # validated runtime/public-site configuration
  features/
    public/                # landing, about, FAQ, contact, terms, privacy
    institution-gateway/   # register, track, login entry, activation
    authentication/        # login, MFA, recovery, context selection
    platform-admin/
      dashboard/ applications/ verification/ reviewers/
      institutions/ support/ audit/ subscriptions/
    institution-setup/
      profile/ hierarchy/ permissions/ academic-structure/ resources/
    memberships/
      invitations/ registration/ verification/ imports/ management/
    academics/             # calendar, programmes, subjects, assignments
    timetable/              # inputs, jobs, validation, approval, publication
    examinations/           # sessions, eligibility, duties, marks, results
    reports/
    notifications/
    workspaces/
      student/ teacher/ coordinator/ principal/ hod/ examination/
  shared/
    ui/ components/ hooks/ api/ auth/ permissions/
    forms/ validation/ utilities/ theme/
  test/                    # cross-feature integration and E2E setup if agreed
```

Map existing feature areas gradually: `features/landing` and `features/public` remain public; `features/institute` is split by responsibility into gateway, setup and membership only when migrated; `features/platform-admin` owns the current Super Admin pages and can gain reviewer/support slices when implemented; `features/auth` remains the source during the identity migration; `features/timetable` retains the current import demo until the production scheduling slice replaces it; student, teacher and coordinator workspaces are retained, migrated or deferred by the Phase 0 inventory.

Apply the dependency direction `app -> features -> shared`. The app may compose features; a feature may consume shared infrastructure; a feature must not import another feature's private implementation. Cross-feature behavior must use a public feature contract or a shared domain contract. Shared UI must not encode one institution role's policy. Pages compose presentational components; feature services own feature API calls; hooks connect services to the UI; schemas own client validation; tests cover observable behavior. Keep API calls out of large page components.

### Design system and UI quality standard

Use one design system for visual consistency but separate shells for different tasks: `PublicLayout` for visitors/applicants, `PlatformLayout` for Support/Reviewer/Super Admin, and `InstitutionLayout`/role workspace shells for institutional users. Share tokens, accessible primitives, feedback components and interaction patterns; do not force identical sidebars or business navigation on every role.

Before broad screen implementation, document:

- Typography families, scale, weights and line heights.
- Primary, neutral and semantic success/warning/error colors, including light/dark contrast.
- Spacing, radius, elevation and icon conventions.
- Button variants and disabled/loading behavior.
- Form labels, required/optional indicators, helper text, field errors and submission feedback.
- Table sorting, pagination, responsive behavior, empty state and row actions.
- Navigation, breadcrumbs, status badges, dialogs, alerts, toasts and progress patterns.
- Breakpoints, mobile navigation, focus styles and reduced-motion behavior.

Prioritize reusable controls actually needed by the first slices: application status badge, accessible text/select/file controls, form section, data table/pagination, empty/error states, confirmation dialog, breadcrumbs, loading skeleton and responsive navigation. Every shared component needs an explicit API/prop contract, keyboard behavior, accessible naming, responsive behavior and loading/disabled states where applicable. Test behavior rather than snapshots alone.

Target WCAG 2.2 AA, subject to team sign-off. Include keyboard-only navigation, visible and logical focus, labels and error associations, screen-reader announcements, contrast, dialog focus management/restoration, zoom/text scaling, accessible status updates, mobile navigation and responsive tables from the first implementation. Do not defer accessibility to final QA.

### Frontend state and API integration contract

Keep state by ownership; avoid one global store:

| State category | Examples | Storage/owner rule |
| --- | --- | --- |
| Server state | Applications, institutions, memberships, hierarchy, schedules | Fetch from API; define freshness, invalidation and retry behavior. Do not duplicate long-lived records into unrelated global state. |
| Session state | Authenticated identity, session status, available assignments | Owned by the auth/session provider and refreshed from the backend. Never persist session secrets in local storage. |
| Active context | Institution, membership, role and permission snapshot | Server-validated selection; reset/refetch context-bound data on every switch. |
| UI state | Dialog, open sidebar, selected temporary tab | Component/local state unless there is a demonstrated cross-feature need. |
| Form state | Draft values, client validation, submission state | Form/page ownership; secure server draft only if approved. |
| Demo state | Current sample timetable/leave/syllabus data | Clearly labelled and kept separate from production API state; preserve current institute-scoped local storage only until explicit migration. |

Use the current React Context and local state where sufficient. Consider a server-state library, form library or schema library only after checking installed dependencies, current patterns and the ADR decision; do not install tools merely because they appear in recommendations. If a server-state cache is adopted, key tenant-bound queries by server-authorized institution and active membership, clear or isolate them on logout/switch/revocation, and define mutation invalidation. Treat URLs, browser storage and UI selections as untrusted inputs.

Create one shared HTTP client (target `shared/api/client.js`) for base URL, credentials, request cancellation where useful, response decoding and structured errors. Feature-owned services contain endpoint operations; components call services/hooks, not hard-coded URLs. API contracts must specify method/path, authentication, tenant context, permission, request/response schema, pagination, error codes, idempotency and audit side effects.

Proposed standard error envelope, to be agreed with the backend before rollout:

```json
{
  "success": false,
  "error": {
    "code": "PERMISSION_DENIED",
    "message": "You do not have permission to perform this action.",
    "requestId": "server-generated-correlation-id"
  }
}
```

Map known errors consistently: unauthenticated/session-expired to session recovery; permission denied to access-denied; validation errors to field/form feedback; not-found to a not-found state; rate-limit/provider/server errors to actionable retry/support states. Never silently convert failures into empty lists, success responses or fake data. Do not expose stack traces, evidence URLs, tokens or internal reviewer notes in client-facing errors.

### Authentication, institution context and permission-aware navigation

One person identity may have separately approved platform assignments and institution memberships, with one or more role assignments per membership. Do not equate a login account with a single institution or role. The server returns available assignments and validates every context switch; the frontend displays only those choices.

Target interaction:

1. Restore the session from the API; display an explicit loading, logged-out or error state.
2. Fetch available active platform assignments and institution memberships.
3. If no valid assignment exists, route to the appropriate public, pending-application or access-help state; never guess a role.
4. If exactly one allowed context exists, select it only through the server's validated context mechanism; otherwise show institution selection followed by role selection.
5. Show institution name/identity and active role in the shell.
6. On switch, request server context validation, discard or segregate tenant-bound caches and UI state, refetch permissions/resources and navigate to the matching workspace.
7. If a membership is revoked or tenant suspended during the session, invalidate context and show the policy-defined recovery state.

Navigation metadata may associate a link with a backend-defined permission key. This controls what the UI displays; the API independently enforces the same permission. Never infer permission from a role label, URL, hidden button or client-side role selector. Keep platform and institution route guards distinct. Direct URL tests are mandatory.

The route ADR must settle canonical paths and preserve compatibility. Current public paths include `/`, `/institute/register`, `/admin/login`, `/admin`, `/admin/content`, `/institutes/:slug/login`, `/institutes/:slug/portal` and `/helpdesk`. The target gateway/tracking/activation paths may be redesigned, but retain redirects or clear migration behavior for existing paths and shared institute links. Slugs help address a tenant; they do not authorize access.

## Long-term platform capability roadmap

This is the long-term target architecture/product roadmap. For current local demonstration work, the agreed Stage 0–9 sequence above takes precedence. Do not jump into the production-scale implementation described here before the local audit is reviewed and the next demo stage is approved. Phases are sequenced by dependency and delivered in small reviewable vertical slices; their exit criteria are release gates, not calendar promises.

### Phase 0 — Product alignment, baseline and decisions

- Confirm the success criteria, institution types, legal/recognition variability, approval authority, reviewer conflict rules and initial operational release scope with the team lead.
- Inventory current routes, API contracts, collections/indexes, account/application records, local-storage demo keys, deployed environments and tests.
- Establish local MongoDB as the interim backend database for frontend development/integration testing; record production database, identity/MFA/session design, document/notification providers, legal retention, subscription assumptions and migration/rollback as approved or pending ADR decisions.
- Define the first production slice and explicitly classify current student/teacher/coordinator features as demo, migrate, or defer.
- Establish role/permission matrix, application state-transition table, tenant threat model and API error conventions before dependent UI work.

**Exit gate:** reproducible local frontend/API/MongoDB dev/test path; baseline route/data inventory; first frontend slice and API contract agreed; production-only decisions explicitly marked pending and do not block independent frontend design/prototyping.

### Phase 1 — Multi-tenant foundation and security

- Define tenant identity, institution lifecycle states, institution membership and platform role assignment as distinct concepts. For local frontend testing, implement only the minimum API/data changes needed for the approved slice; keep production-wide hardening behind the approved target database and security ADR.
- Establish a single trusted tenant-context resolver from the authenticated session/membership. Check account, institution, membership, active role, permission and resource tenant on every protected API request.
- Keep frontend development on the server-owned API contract. Use the current local MongoDB API for supported flows; use explicit synthetic fixtures for unsupported multi-membership/MFA/context behavior until the required endpoint exists.
- Use current MongoDB unique indexes and API-side tenant scoping for local integration tests. Do not describe these prototype controls as production DB-level isolation; add the final controls required by the approved actual database before production release.
- Implement only the focused audit/error/index/test changes needed by the local slice; defer production migration, backups, RLS or equivalent database hardening until the actual persistence target is confirmed.
- Build frontend auth/route guards around server-returned assignments; route protection is usability, never the security boundary.

**Exit gate:** the local test path reliably exercises API-backed frontend behavior with synthetic records and focused authorization tests; production-grade tenant isolation remains an explicit release blocker until verified against the team-approved database.

### Phase 2 — Institution gateway, application, verification and approval

- Add Institution Gateway actions for registration and existing institution login; preserve old public routes with redirects where necessary.
- Build multi-step application UX with save/review/submit, type-aware fields, document evidence, consent and accessible validation.
- Add secure application reference/tracking without portal privileges; implement all application states and notifications.
- Build centralized application queue, filters, assignments, reviewer workspace, evidence checklist, verification exceptions, findings and case history.
- Add final Super Admin decision workflow, separation of duties, decision reason and audited status transitions.
- Add duplicate detection as a review signal with human resolution; never auto-merge or auto-approve solely on a fuzzy match.

**Exit gate:** end-to-end tests cover successful approval and each request-info/hold/reject/re-submit path, duplicate/conflict cases, unauthorized tracking, reviewer self-approval prevention and notification failure visibility.

### Phase 3 — Tenant provisioning and initial IT Administrator activation

- Provision a tenant only after valid final approval; assign stable institution ID, unique human-friendly slug, lifecycle status and initial configuration records idempotently.
- Verify the nominated administrator through an independent institutional contact/evidence and record that decision separately from institution approval.
- Issue secure, expiring, one-use invitations; provide confirm-contact, password set, MFA setup, responsibility acceptance, revoke/reissue and expiry handling.
- Create institution membership and IT Administrator role only on successful activation. Support secure replacement without deleting tenant configuration/history.
- Provide audit events and safe administrative recovery for partial provisioning failures.

**Exit gate:** no login is possible at submitted/approved-but-unactivated stages; activation produces only the intended institution membership; replayed/expired/revoked tokens and cross-tenant invite use fail.

### Phase 4 — Platform governance and multi-institution management

- Build Super Admin dashboard and institution directory with application, verification, active/suspended, setup, subscription and administrator-change summaries.
- Build Reviewer assignment/queue and Support tools with least-privilege scopes; no public platform signup.
- Implement platform user provisioning, permissions, reviewer workload/conflict management, audit views and institution detail view.
- Add institution suspend/reactivate/closure and admin-replacement request workflows with reasons, approvals, session revocation, recovery/export safeguards and complete history.
- Add central subscription status/entitlement surfaces only after commercial policy and processor decisions are approved.
- Support scale-safe pagination, filtering, sorting, search and rate-limited bulk operations.

**Exit gate:** independently verify all role boundaries and lifecycle transitions; platform user cannot become tenant admin or access academic records merely by viewing an institution in central management.

### Phase 5 — IT Administrator setup and institutional governance

- Deliver setup dashboard and institution profile review/completion.
- Build configurable campuses, organizational units, designations, reporting relationships and authority assignments; support institution-type templates only as optional starting points.
- Separate designation, role and permission. Add approval workflows for sensitive permission/hierarchy changes, effective dates, version history and rollback/superseding versions.
- Add academic calendar, department/programme/class/section/semester/batch/subject configuration and validated relationships.
- Add resource configuration for rooms/labs, capacity, equipment, availability, working days and periods.
- Add delegated setup tasks, status notifications and progressive feature gates based on required configuration.

**Exit gate:** two institution types can configure different valid hierarchies; unauthorized or invalid changes cannot activate; prior approved versions remain inspectable and auditable.

### Phase 6 — User and membership provisioning

- Implement institution-specific invite and self-registration workflows for staff and students, with controlled designations and requested role.
- Build CSV/XLSX import as an asynchronous, tenant-scoped job: template/version, upload validation, preview, duplicate detection, correction, row-level result, batch assignment, retry/idempotency and invitation generation.
- Add PDF extraction only after evidence privacy, scanning, data accuracy, manual correction and operational cost are approved.
- Route membership verifications through the approved institutional hierarchy; allow institutional authorities to approve without platform-level review unless required by policy.
- Add membership revocation, role change and institutional departure flows that preserve academic history and revoke applicable sessions.

**Exit gate:** imports cannot create cross-tenant associations, retries do not duplicate accounts, malformed rows are reported, only authorized verifiers can decide membership, and invitations remain one-use/expiring.

### Phase 7 — Institutional dashboards and academic operations

- Replace demo identity/role navigation with backend-provided active role context and permission-aware dashboards for IT Admin, Principal/Registrar, HOD, Faculty, Examination Controller/staff, Student and non-teaching staff.
- Build academic planning and assignments against approved, versioned configuration.
- Implement timetable input, background generation, hard-constraint validation, conflict/infeasibility reporting, reviewer approval and publication. Preserve draft/approved/published versions.
- Implement disruption/absence reports and repair proposals; validate workload, room, faculty and class constraints before approval and publication.
- Implement examination sessions, eligibility, timetable, room/invigilation allocation, attendance, marks, grading and result approval/publication.
- Migrate local-storage demo workflows only by explicit data/behavior contract; mark unimplemented modules clearly until backend integrations and tests pass.

**Exit gate:** end-to-end role tests show users see only authorized functions and tenant data; no schedule/result is published without successful validation and required approval; demo data is not mistaken for production data.

### Phase 8 — Notifications, reporting, subscriptions and operations

- Deliver reliable status, invitation, request-information, setup, import, schedule and renewal notifications with retry visibility and delivery history.
- Implement tenant and platform audit/reporting with minimum necessary personal data and export controls.
- Implement subscription entitlements and lifecycle policy once approved; use grace/restriction behavior that preserves data and supports authorized recovery.
- Add operational monitoring for API, database, workers, queues, notification delivery, storage, latency/error rates, failed logins, MFA failures, privileged changes and cross-tenant denial signals.
- Add privacy-preserving platform analytics, incident response, support access controls, backups/restore drills and disaster recovery.

**Exit gate:** alerts and dashboards report failures rather than silently treating them as success; restore/rollback and incident playbooks have been exercised; entitlements are checked by the backend.

### Phase 9 — Release readiness and progressive rollout

- Complete threat modeling, dependency/security review, accessibility and responsive checks, performance/load tests and data-protection review.
- Run migration rehearsals on sanitized copies, verify counts/referential integrity, rehearse rollback, and confirm preservation/export of existing records.
- Release behind feature flags or controlled cohorts; monitor error, authorization-denial, latency, queue and support metrics; define rollback triggers and owners.
- Train Platform Support/Reviewers/Super Admins and institution administrators; publish current user guides, support runbooks and release notes.
- Remove obsolete flows only after migration, telemetry and compatibility checks prove they are no longer needed.

**Exit gate:** signed-off product/security/privacy criteria, successful restore and rollback rehearsal, no unresolved critical tenant-isolation or authorization defect, support ownership and measurable rollout/rollback thresholds.

### Execution-level phase playbook

The ten phases above are the product sequence. This playbook describes how to execute each phase as reviewable vertical slices. Complete backend contracts and tenant authorization before calling a UI flow production-ready. Frontend design and prototyping may use synthetic data while an API is being built, but mocks must be visibly isolated and replaced/verified before the phase exit gate.

#### Phase 0 — Product alignment, repository audit and architecture

**Execution order**

1. Establish named owners for product decisions, API/data model, frontend shell, security/privacy, operations and release. Record one decision-maker for each blocking decision.
2. Complete the baseline audit defined above. Record all current routes, role guards, layouts, API operations, storage keys, demo data, tests and deployment assumptions. Mark each item retain/refactor/migrate/replace/defer.
3. Draw the current registration, approval, initial credential, login and tenant-access sequence from the code. Compare it to the required sequence and enumerate data/route compatibility consequences.
4. Approve a user and authority matrix. At minimum distinguish anonymous applicant, nominated IT Administrator (not yet activated), platform Support, platform Reviewer, platform Super Admin/delegate, institution IT Administrator, Principal/Registrar, HOD, Faculty, Examination Controller/staff, Student and non-teaching Staff. For each, list allowed reads, writes, approvals and data scope.
5. Define the institution application state machine, membership state machine, invitation state machine, institution lifecycle state machine and configuration approval state machine separately. For every transition specify actor, prerequisites, reason/evidence, notifications, audit event and failure/retry behavior.
6. Complete the ADRs listed above. Approve the local MongoDB dev/test profile now; keep production database, tenant enforcement and migration pending until the team provides its target. Confirm account linking and whether one global identity may have both platform roles and institution memberships before implementing dependent production behavior.
7. Agree the canonical frontend route map, API error/pagination/versioning rules, file/document policy, notification channels, initial production scope and release rollback owner. Make unapproved assumptions explicit.
8. Select one thin first production slice—recommended: application submission → reference/tracking → reviewer decision → approved tenant awaiting admin activation. Estimate and break it into API, UI, tests and migration tasks.

**Outputs:** repository inventory; approved/pending ADR register; role/permission and state-transition matrices; route/API contract drafts; threat model; first-slice tasks with owners and acceptance criteria. Store under the approved `docs/` locations only when these deliverables are produced.

**Exit gate:** product owner has accepted workflow and first frontend slice; local MongoDB startup/configuration and API compatibility are understood; production DB decisions are clearly pending rather than guessed; no source-code refactor has begun solely to match a proposed folder tree.

#### Phase 1 — Multi-tenant foundation, identity and authenticated application shell

**Local backend support for frontend testing**

1. Start the local MongoDB service and use `mongodb://127.0.0.1:27017/nexus_campus_dev` through the existing API `MONGODB_URI` setting. Keep connection details in the API environment only.
2. Use `Backend/nexus-campus-api/.env.example` as the variable-name template for a local ignored `.env`; provide a local-only generated `SESSION_SECRET` and synthetic Super Admin email/password. The current API validates these settings, connects to MongoDB, creates indexes and seeds the configured Super Admin on startup.
3. Keep the existing Express API and add only the endpoints/persistence needed by the frontend slice being tested. Validate request/response shape and server-side permissions; add a synthetic seed fixture when a screen needs representative data.
4. Use the existing API health endpoint to confirm process availability and verify database connectivity through successful API startup/data operations. Do not treat a basic `status: ok` health response alone as proof the database is ready.
5. Use the current API test command against a dedicated local test database/fixture strategy. Any future reset command must require an explicit local environment and refuse a non-development URI; do not add destructive automatic reset-on-start behavior.
6. Do not add production migration machinery or a second database implementation merely to satisfy an unapproved target architecture. Record production persistence as pending and maintain the current database/API boundary.

**Production backend work, after the team supplies and approves the actual database**

1. Confirm the database service/type/version, environment, network access, secret delivery, owner, data model and migration responsibility with the team lead/backend owner.
2. Keep the frontend API contract stable where possible. Implement/configure database access only in the backend, add migrations/constraints and tenant controls for the approved database, and use a non-production environment first.
3. Load synthetic test data, run API contract and tenant-isolation tests, validate migration/backup/restore and review access policy before pointing any frontend environment at it.
4. Move to real/sensitive data only after privacy, retention, access, backup, security and release approvals.

**Frontend execution**

1. Keep the existing app entry point; extract providers/router/layouts only as required by an approved slice. Do not replace all `App.jsx` routes in one change.
2. Add explicit session states: restoring, authenticated-with-context-needed, authenticated, signed-out, expired/revoked and API-unavailable. Display an error/retry state for API failures.
3. Add institution/role selection only against assignments returned by the backend. Show current institution and role in the shell.
4. Add permission-aware navigation and route-level access-denied handling. The UI may hide unavailable links but must not be treated as authorization.
5. On logout, account switch, tenant switch or revoked assignment, clear context-bound state and refetch server state; prevent prior tenant data from rendering during the transition.
6. Keep public, platform and institution shell composition separate while reusing accessible shared primitives.
7. Connect completed screens to the local API through the shared frontend API client; never connect the browser to MongoDB or expose backend `.env` values.
8. For a feature without an API yet, use clearly labelled synthetic fixtures behind a feature-level service boundary so the service can later call the same agreed endpoint without rewriting UI components.

**Tests and exit gate:** locally exercise supported API-connected flows with synthetic records and verify direct URL/API denial for the implemented authorization cases; prove old tenant data does not render during context switches when switching is implemented. Mark unavailable endpoints/context features as mock or blocked. Platform personnel have no tenant academic access unless a separately approved, scoped support flow grants it. This local gate does not certify production database isolation.

#### Phase 2 — Institution gateway, application, verification and approval

**Frontend screens and sequence**

1. Institution gateway with two clear actions: **Register Institution** and **Institution Login**. The applicant flow stays public; login directs existing members to authentication/context selection.
2. Registration wizard: (1) basic institution identity/type, year and contacts; (2) location, legal/recognition/affiliation details conditional on institution type; (3) campus/department and approximate people counts; (4) initial IT Administrator nomination and institutional association; (5) evidence uploads; (6) review, declarations and consent; (7) submission confirmation.
3. Each step needs save/continue/back, progress, field-level errors, accessible file feedback and duplicate-submit prevention. Preserve user-entered values after recoverable network failures. Draft persistence is disabled until privacy/retention rules are approved.
4. Confirmation shows the generated reference and tracking instructions. Tracking uses a separate secret/link, supports request-information response and shows applicant-visible history only. It must not show reviewer notes, identity evidence, private documents or access credentials.
5. Reviewer queue has filters, assigned/unassigned cases, workload and conflict warnings. Case workspace shows submitted fields, evidence access history, automated check results, exception reasons, verification checklist, findings, applicant requests and full audit history.
6. Super Admin decision workspace shows reviewer recommendation and evidence, then allows only authorized final decisions: approve, reject, request information or hold. Require decision reason and show consequences before confirmation.

For early frontend delivery, screens may be built against contract fixtures. The current API only accepts the smaller existing application payload and does not yet provide the complete evidence/tracking/reviewer flow; add local Mongo-backed API capability slice by slice only when needed to demonstrate the accepted flow. Keep full frontend behavior and local persistence separate from assumptions about the final production database.

**Backend/API dependencies**

- Submission endpoint validates and stores the application and evidence metadata, creates an unguessable reference/tracking credential, emits an audit event and queues notifications.
- Applicant-facing tracking endpoints require the tracking credential, rate limits and limited DTOs; reviewer endpoints require assigned/authorized case scope.
- State changes use explicit allowed transitions and optimistic concurrency/idempotency. Record who changed status, when, why, and relevant evidence/check version.
- Duplicate detection should surface candidates and reasons to an authorized reviewer. Do not auto-merge institutions or reject solely on fuzzy matching.
- Verification integrations run only when authorized providers/data sources are approved; unavailable checks enter the evidence-based exception flow and are visible as such.

**Exit gate:** automated E2E covers each registration step, validation/file failure, submit retry, secure tracking, request-information/re-submit, reviewer recommendation, final approval/rejection/hold and unauthorized access. Applicant cannot approve own case; reviewer cannot make the final decision or approve a conflicted case.

#### Phase 3 — Tenant provisioning and initial IT Administrator activation

1. After final institution approval, create tenant/provisioning records in an idempotent transaction/workflow. Provisioning retries must not create duplicate tenant, slug, membership or invitation records.
2. Keep tenant lifecycle separate from application status; approved-but-not-activated is not an operationally active tenant.
3. Independently verify nominee contact and authority. Store the confirmer/evidence and verification outcome distinctly from institution existence/recognition and final institution approval.
4. Issue a random, single-use, expiring, revocable activation invitation bound to the approved institution and nominee. Store only a token hash; never create or email an initial reusable password.
5. Frontend activation screens: invitation validation; contact confirmation; password setup; MFA enrollment; responsibilities/terms acceptance; activation result; expired/revoked/reissued recovery.
6. On successful activation, atomically establish the user identity if needed, institution membership and IT Administrator role; audit each assignment. If a person already has a global account, link the membership only after identity verification.
7. First login lands on the setup dashboard and explains unfinished sections, current permissions and next recommended action. Do not block secure login on full setup.
8. Add controlled invitation resend/revoke, nominee replacement request, expired-link behavior and support recovery. Support cannot bypass verification or silently impersonate the nominee.

**Exit gate:** no application-stage or approved-but-unactivated user can sign in to the tenant; only intended nominee can consume invitation; token replay, wrong email, wrong tenant, expiry and revocation are denied; activated membership is limited to its tenant and IT Administrator permissions.

#### Phase 4 — Platform governance and multi-institution management

**Build in this order**

1. Platform shell, global dashboard and case/application counts from paginated backend data; mark all metrics as illustrative until live-backed.
2. Institution directory with search/filter/sort/pagination by name/type/location/status/subscription/setup state, with server-side scope and query limits.
3. Institution detail view: stable institution ID, profile, application/verification history, admin assignment, tenant status, setup completion, subscription state, last activity and security alerts.
4. Reviewer management: provision platform users internally; set role/availability/expertise; assign/reassign cases; display conflict-of-interest reason and workload; audit assignment changes.
5. Support workspace for tickets/assistance with scoped information. Any exceptional tenant access must require a separate purpose, approval, time limit, narrow permissions and complete audit; default is no academic-record access.
6. Lifecycle actions: suspend, request reactivation, approve reactivation, replace IT Administrator and close/archive institution. Confirm scope, reason, impact, session revocation, notification and recovery/export before final action.
7. Subscription list and entitlements only after plan, price, processor, grace period and restriction rules are approved. Until then, expose only agreed informational/pending state, not fake payment processing.

**Exit gate:** tests show Support, Reviewer and Super Admin capabilities differ; reviewers cannot bypass assignments/conflict rules; viewing an institution never grants its operational permissions; lifecycle changes preserve records and revoke/restore access as specified.

#### Phase 5 — IT Administrator setup, hierarchy and institutional governance

1. Implement setup dashboard with backend-computed section states (not a frontend counter): `not_started`, `in_progress`, `submitted`, `needs_changes`, `approved`, `blocked` as agreed. Each state includes owner, last update, blocker and permitted action.
2. Institution profile: review approved application values, edit allowed operational details, verify contacts, manage campuses and request approval for controlled fields. Show provenance for prefilled values.
3. Hierarchy editor: add/edit/deactivate campuses and organizational units; configure parent/child relationships, designations, authority assignments and effective dates; visualize an accessible tree and provide change preview.
4. Validate no cycles, invalid parent types, duplicate active identifiers or orphan assignments. Changes requiring approval create a pending version; don't mutate active hierarchy until approved.
5. Roles and permissions: display platform-approved permission definitions; allow institution role assignment within policy. Distinguish title/designation from role and permission; require strong confirmation/MFA where policy dictates privilege changes.
6. Academic setup: academic sessions/calendars, programme/course, department, class, section, semester, batch, subject and subject combinations; validate relationships and institution-local references.
7. Timetable resources: rooms/labs, capacity, equipment, availability, working days, periods and breaks; flag conflicts before setup can be submitted.
8. Delegated setup tasks: assign an allowed section to an active member with due date/status; delegatee cannot approve own sensitive change unless policy allows it; show audit and notification.
9. Add approval inbox and version history; approved configuration versions are immutable snapshots or otherwise preserve prior state and actor. Rollback creates a new version rather than erasing history.

**Exit gate:** school and university examples configure materially different structures; invalid/cyclic hierarchy and unauthorized permission changes fail; approval, effective-date and version history work; setup progress derives from backend state and does not block access unnecessarily.

#### Phase 6 — Membership, staff/student onboarding and imports

1. Implement invitation workflow first for an individual user: authorized issuer, institution, requested membership/role, verified contact, expiry, activation and revoke/resend. Role is not trusted from a public form.
2. Implement self-registration: identify tenant using an approved method, collect requested relationship/designation and evidence, verify identity and institutional association, route to the institution's approved verifier and activate only after approval.
3. Implement a versioned CSV/XLSX template for staff and students. The user uploads, confirms institution context, maps columns if necessary, previews normalized values and sees per-row validation/errors before submission.
4. Validate file size/type and content server-side; reject formulas/macros where unsupported; protect against spreadsheet formula injection in exports; malware-scan file evidence; store outside public assets.
5. Match duplicates only within authorized identity/tenant policy. Provide possible-match explanation and safe resolution rather than automatic destructive merges.
6. Process accepted batches asynchronously with job ID/status, bounded batch size, progress, row-level outcomes, retryable/non-retryable errors, cancellation policy and idempotency key.
7. Assign batches to coordinators only with an authorized scope; individual membership decisions flow to institution verifiers, not automatically to platform Super Admin.
8. Invite users individually after acceptance; track invitation delivery/activation without revealing other members' private data.
9. Defer PDF extraction until legal basis, storage, extraction accuracy, manual correction, cost and security requirements are agreed and tested.
10. Implement membership changes: role additions/removals, department transfer, leave/departure, session revocation and historical attribution.

**Exit gate:** mixed valid/invalid files show correct row-level results; retry cannot duplicate records; cross-tenant references are rejected; only authorized institution verifiers approve memberships; invitations are one-use and all status/error outcomes are visible.

#### Phase 7 — Institutional workspaces and academic operations

**Role workspaces:** deliver navigation from backend-authorized assignments for IT Administrator, Principal/Registrar, HOD, Faculty, Examination Controller, Examination Staff, Student and Non-teaching Staff. A user with multiple roles uses one active role context at a time. Each workspace defines its permitted tasks and read scope; do not implement every dashboard as a copy of the admin shell.

**Academic planning sequence**

1. Select active academic session and configure periods, programmes, subjects, classes, groups and enrollment.
2. Assign faculty and workloads; validate qualifications/availability and department scope.
3. Build timetable inputs from approved calendar, faculty, class, room/lab capacity, periods, breaks and scheduling constraints.
4. Submit generation as a tenant-scoped backend job. Frontend shows queued/running/progress/failed/cancelled states, safe retry and job details.
5. Display candidate timetable, independent validator results, hard conflicts and infeasibility explanations. Support correcting inputs and regenerating without overwriting a published version.
6. Route valid candidates to authorized reviewers; show comments/decision history; publish only after required approvals. Mark prior schedules superseded, preserve them and notify affected users.

**Disruption workflow:** authorized user reports absence/closure; system finds affected timetable entries; repair service proposes alternatives; validator checks faculty, room, subject, workload and cohort conflicts; authorized coordinator reviews/approves; publish version and notify impacted users. UI must never imply a proposal is active before publication.

**Examination workflow:** create examination session; define eligible candidates; build timetable; allocate rooms/invigilators; record attendance and marks; validate grading; route results to authorized approver; publish approved results. Separate marks entry from result approval where policy requires. Track correction/amendment as a new audited version, not silent overwrite.

**Academic session transition (explicit Phase 7 workstream)**

1. Create a proposed next academic session while the prior one remains active/readable.
2. Review prior session summary and choose explicit promotion/mapping rules for student cohorts, programmes and subjects.
3. Progress students with preview counts, exceptions and duplicate/invalid mapping report.
4. Review faculty appointments, subject assignments and workload for the new session.
5. Configure new academic calendar/resources and generate the new timetable.
6. Resolve all blocking validation issues; submit transition for the required institutional approval.
7. Activate the new session at the authorized effective date; preserve prior session, schedules, enrollment and results as historical records.
8. Provide historical session navigation subject to permissions and institution retention policy.

Frontend screens: session overview, create-session form, transition wizard, student progression preview, faculty reassignment, subject mapping, resource validation report, approval dashboard and historical-session explorer.

**Exit gate:** schedule drafts cannot be mistaken for published schedules; conflicts block publication; result release requires approval; session transition reports incomplete mappings, does not mutate historical sessions and is reversible only through an audited correction/new version.

#### Phase 8 — Notifications, reporting, subscription and operations

1. Build notification center and preference/read states for application, verification, invitation, membership, setup, import, timetable, disruption, examination, security and subscription events.
2. Keep delivery channel/provider and templates behind approved service contracts. Record delivery attempt/status, retry schedule and final failure. Show pending/failed delivery honestly and provide safe resend without duplicate side effects.
3. Provide institution reports for setup, membership, academic workload, resource usage, timetable and examinations according to role scope. Add export permission, tenant scope, privacy filtering and audit event.
4. Provide platform-level aggregate statistics without exposing unnecessary student/faculty PII. Add platform audit search with least-privilege access and safe pagination.
5. Implement subscription plans, entitlements and billing only after commercial policy is approved. Backend determines enabled capabilities; frontend display is informational, not enforcement.
6. Implement renewal reminders, grace/restriction state and reactivation after payment/decision. No payment issue silently deletes data or permanently disables export/recovery.
7. Add operational dashboards for API/database/worker/queue/storage/notification health, latency/errors, failed logins/MFA, privileged changes and tenant-isolation denials. Restrict detailed telemetry to responsible platform roles.
8. Exercise incident response, backup restore and disaster-recovery procedure; document the owner and expected recovery objective approved by the team.

**Exit gate:** failed provider/background jobs are visible and recoverable; entitlements are checked server-side; audit/report exports are permission-scoped; restore and incident runbooks have been exercised.

#### Phase 9 — Release candidate, migration and progressive rollout

1. Freeze scope for the release and trace every requirement to a test or signed-off manual check. Resolve all critical/high security findings before release.
2. Run frontend lint/build and focused unit/component/integration tests; API tests and tenant-isolation/security suites; contract checks; migration checks; then relevant full regression and E2E journeys.
3. Test supported browser sizes and keyboard/screen-reader paths for public registration, authentication, reviewer approval, tenant switching, setup, imports and critical academic tasks.
4. Run performance/load tests with synthetic tenants and measured workload assumptions; inspect pagination, query/index behavior, import/scheduling queue throughput and rate limiting.
5. Rehearse migrations on a sanitized dataset: backup, migrate, validate record counts and references, test reads/writes, rehearse rollback/forward-fix and verify export/restore. Never use live applicant/student data in routine tests.
6. Deploy behind a feature flag or limited cohort. Define rollout owner, health indicators, stop/rollback thresholds and support escalation before exposure.
7. Monitor authorization denials, cross-tenant alerts, API errors, latency, background-job outcomes, activation/import success and support tickets. Expand only when thresholds remain within agreed bounds.
8. Train Support, Reviewers, Super Admins and first institution administrators; publish current guides, release notes, operational runbooks and known limitations.
9. Remove legacy routes/data only in a later reviewed change after compatibility, telemetry and migration evidence show it is safe.

**Exit gate:** product, security, privacy, accessibility and operations owners sign off; no unresolved critical tenant-isolation flaw; migration, restore and rollback have succeeded; support ownership and progressive rollout thresholds are documented.

#### Cross-phase parallel work and dependency rules

| Work item | Can start before production API? | Must be true before production completion |
| --- | --- | --- |
| Design tokens and accessible primitives | Yes, after visual direction approval. | Reused in real screens; accessibility checks and responsive states pass. |
| Public website redesign | Yes, using current configurable site content. | Content editor/validation contract and current public routes remain functional. |
| Registration wizard UI | Yes, against an approved API schema with synthetic data. | Server validates and persists application/evidence; all state/error paths work. |
| Reviewer workspace UI | Yes, with a stable case contract. | Server enforces assignment, decision separation and conflict rules. |
| Institution selector prototype | Yes, with fixtures only. | Backend returns/validates assignments and switch; tenant cache isolation tests pass. |
| Timetable UI | Yes, using synthetic schedules explicitly marked as mock. | Backend job, independent validator, approvals and publish state are integrated. |
| Examination screens | Yes, using synthetic data explicitly marked as mock. | Backend workflow, role controls and approval/publication behavior are integrated. |

Do not block low-risk design work on unfinished services, but never report a mock-backed page as a completed product capability. Agree contract schemas and use fixtures generated from those schemas to reduce parallel integration rework.

## Git, change and delivery management

- Keep `main` releasable and use short-lived local branches named by work item and scope, for example `feature/application-tracking`, `feature/tenant-authorization`, or `fix/invite-expiry`.
- Split delivery by vertical slice and data/API contract. Avoid one branch for a broad frontend/backend rewrite; avoid unrelated cleanup in feature branches.
- Before editing, check `git status`, branch and target files. Preserve unrelated work and review the final diff for accidental generated files, `.env` content, uploads, local databases and build output.
- Each change should have a linked issue/task, a bounded outcome, affected modules, security/data impact, tests, migration/rollback notes and reviewer/owner.
- Use pull requests for shared changes; require review from the frontend/backend/security owner as appropriate. Do not bypass required checks or force-push shared history.
- Commit coherent changes with clear messages; never commit secrets or real applicant/student data. Use environment-specific secret stores and sanitized fixtures.
- Do not push a branch or commit unless explicitly requested by the user. When a push is authorized, push only the reviewed intended branch.
- Coordinate parallel contributors through module ownership and API contracts. Avoid simultaneous edits to router/auth/data-model files; nominate one owner for shared schemas, tenant middleware and migrations.
- Require CI checks appropriate to touched areas: frontend lint/build/tests; API unit/integration tests; migration checks; tenant-isolation/authz tests; contract tests; and documented manual checks where automation is not yet available.
- Make database migrations backward-compatible where practical: expand schema, deploy compatible code, backfill, validate, switch reads/writes, then remove obsolete fields in a later release. Never silently drop tenant data.

### Task and review workflow

Every work item should record: task ID; phase; user outcome; bounded scope; owner; dependent tasks/ADR/API contract; affected frontend/backend folders; data and security impact; acceptance criteria; test cases; migration/rollback; review owner; and status (`pending`, `in progress`, `blocked`, `in review`, `accepted`). Use the repository's agreed tracker; do not create a second tracker that diverges from the team's issue system.

Execute each task in this order: confirm acceptance criteria; check dependencies and cleanly identify pre-existing work; implement the smallest coherent vertical slice; self-review changed files and API contract; run focused tests/lint/build; check unauthorized/error/loading/empty states; review the complete diff for unrelated/generated/sensitive content; request the relevant engineering/security review; fix findings; merge only after required checks pass; update phase/task status and directly related documentation.

Reviewers should verify requirement correctness, feature ownership, shared-component reuse, absence of unnecessary dependencies/duplication, error and recovery behavior, backend contract alignment, tenant/permission boundaries, accessibility, regression impact and tests. Authentication, authorization, tenant context, shared schema and migration changes require explicit backend/security review.

## Verification strategy

### Required security and data tests

- Tenant A cannot read, modify, enumerate or infer tenant B data by changing URL, slug, ID, query, import row, role context or API payload.
- Every protected request checks authenticated user, account state, institution lifecycle, active membership, active role, permission and resource ownership.
- Platform support/reviewer/super-admin permissions are distinct; reviewer conflict and self-approval are blocked; exceptional support access is explicit, scoped, time-limited and audited.
- Application, invitation, membership, hierarchy, role, subscription and lifecycle transitions reject invalid states and unauthorized actors.
- Audit logs omit secrets/passwords/tokens and capture actor, tenant, action, target, result, timestamp and decision reason as required.
- File uploads enforce type/size/content validation, malware scanning, non-public storage and authorized access; private evidence is not served from public frontend assets.
- Bulk jobs are tenant-scoped, bounded, idempotent, resumable and observable; bad rows or worker/provider failures produce explicit outcomes.

### Functional and user experience tests

- Run end-to-end journeys from institution landing/gateway through application tracking, review, approval, activation and first setup login.
- Exercise every application state and notification path, administrator replacement, suspension/reactivation and invitation expiry/reissue.
- Test role-specific navigation and direct URL access, responsive/mobile layouts, keyboard operation, accessible labels/errors, loading/empty/error states and localization readiness.
- Validate academic configuration dependencies, schedule conflict/infeasibility cases, approval-before-publish, examination result approval and historical version preservation.
- Keep tests focused on introduced behavior, with API integration and database isolation coverage as the priority for tenant boundaries.

### Frontend testing matrix

Use existing checks first. Current frontend scripts are `npm run lint` and `npm run build` from `Frontend/nexus-campus-app`; the API provides `npm test` from `Backend/nexus-campus-api`. The current API test runner is Node's built-in test runner and current frontend manifests do not yet define a test script. Add frontend testing tools only after the team approves the test stack and a behavior requires it; Vitest, React Testing Library, Playwright, axe and visual-regression tools are candidates, not existing capabilities.

| Test layer | Purpose | When required |
| --- | --- | --- |
| Static analysis/build | Catch syntax, lint, bundling and dependency issues. | Every frontend change; run API checks for backend changes. |
| Unit | State transitions, validators, permission display helpers and data mapping. | Add focused cases for changed logic. |
| Component | User interactions, accessible errors, loading and disabled states. | Forms, dialogs, tables, navigation and context-switch UI. |
| API integration | Validate endpoint authorization, tenant query scope and state changes. | All backend workflow/security changes. |
| Contract | Keep frontend payload/response expectations aligned with backend schemas and error codes. | New or changed API operation. |
| E2E | Validate critical cross-screen user journeys. | Onboarding, activation, institution switch, imports, schedule/result publish and release candidate. |
| Accessibility | Keyboard, focus, labels, contrast and announcements. | Shared components and critical workflow screens. |
| Performance/load | Validate response times, bounded pagination and asynchronous throughput under agreed synthetic load. | Release candidate and major scaling changes. |
| Visual regression | Detect unintended layout changes where an approved baseline/tool exists. | High-value shared layouts or visual redesign; not a substitute for behavior tests. |

Required frontend scenarios:

- **Authentication:** session restore, valid/invalid login, logout, expired/revoked session, MFA challenge, activation login, protected deep link, API unavailable and recovery.
- **Tenant context:** one/multiple memberships, multiple roles, switch institution and role, suspended institution, revoked membership, changed permissions during session, unauthorized slug/ID and no stale data from prior context.
- **Registration:** required/conditional fields, institution-type-specific legal details, invalid/oversized file, failed upload, network error, preserved form values, duplicate submit, successful reference, tracking credential and invalid/expired tracking.
- **Review:** reviewer assignment, conflict warning, unassigned case restrictions, recommendation, information request/resubmission, hold, rejection, final approval and prevention of self/conflicted approval.
- **Activation:** wrong nominee, expired/revoked/replayed token, password policy, MFA failure, responsibilities acceptance, resend/reissue, already-linked account and first-login setup route.
- **Setup:** backend-derived progress, allowed profile edits, hierarchy cycle/invalid parent, permission change approval, delegation, version history and superseding/rollback flow.
- **Import:** valid and malformed workbook, missing headers, duplicate rows, mixed validity, formula/file checks, retry, cancelled/failed job, cross-tenant reference and row-level results.
- **Academic operations:** session creation, subject/faculty mapping, schedule generation progress, infeasible schedule, room/faculty conflict, approval before publication, disruption repair, exam eligibility, marks validation, result approval and historical result access.

Cross-feature regression is mandatory for changes to shared infrastructure:

| Changed area | Minimum regression set |
| --- | --- |
| Auth/session provider | All login audiences, session restore, logout, protected routes and role dashboards. |
| Router/base path | Public pages, current/legacy routes, login redirect, institution deep links and GitHub Pages base path. |
| Shared layout/theme | Public landing, admin, institute admin, student, teacher and coordinator workspaces affected by the component. |
| API client/error handling | Every connected feature and all error/retry/credential behaviors. |
| Permissions/context | Direct URL and API checks for every affected role and at least two tenant fixtures. |
| Site content schema/editor | Defaults, validation, live preview, save and public rendering. |

Run local/staging tests with synthetic fixtures representing a school, college, university, multi-campus institution, institution with several departments, one user with multiple memberships/roles, a suspended tenant and incomplete onboarding. Do not copy applicant, identity, student or faculty personal data into ordinary fixtures.

### Release quality gates

For each feature, verify that criteria are met; API contract and role ownership are correct; permission and tenant scope are tested; loading/empty/success/error/denied/recovery states work; server validation is authoritative; responsive and accessibility checks pass; focused tests pass; relevant existing features pass regression; lint/build succeeds; documentation and migration/rollback are updated; and mock data is clearly distinguished from production data. Coverage percentage alone is not acceptance.

Recommended CI order (subject to actual tooling): lockfile/dependency checks → lint/static checks → unit tests → component/API integration tests → production build → contract and tenant-isolation tests → relevant E2E tests → review/approval. Security-sensitive changes cannot pass release based only on frontend route tests; backend authorization evidence is required.

## Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Cross-tenant data exposure | Tenant context derived server-side; data-store isolation/constraints; negative integration tests on every tenant-owned module. |
| Unapproved administrator receives privileges | Separate nominee verification, platform approval, one-time activation, MFA and audited membership creation. |
| Prototype shortcuts become production assumptions | Label demo behavior; migrate one vertical slice at a time; use production-readiness gates. |
| Production database is not yet supplied | Continue frontend work and local integration testing through the existing Express API/local MongoDB setup; keep production persistence and migrations pending and isolated from frontend code until the team lead approves the target. |
| One global hierarchy does not fit institution types | Configurable hierarchy and type-aware optional templates; validate workflows with school, college and university examples. |
| Sensitive uploaded evidence is mishandled | Approve storage, retention, encryption, malware checks, access, legal basis and deletion before accepting real documents. |
| Imports or scheduling overload synchronous APIs | Use bounded asynchronous jobs, idempotency, queues and tenant-aware monitoring after workload requirements are measured. |
| Payment failure causes data loss or unfair lockout | Approve grace/restriction/recovery policy; preserve records and test reactivation before billing enforcement. |
| Broad rewrite breaks existing users or public pages | Maintain route/API compatibility during rollout, use flags, rehearse migration/rollback and remove old routes only after measured adoption. |
| Frontend and backend use different permission assumptions | Define one permission vocabulary and contract; have the API enforce it; add direct-route and API denial tests. |
| Tenant switch leaks old cached responses | Clear or tenant-key context data, abort stale requests, reset view state and test delayed-response races during switching. |
| One global state store couples every feature | Define server/session/context/UI/form ownership; add global stores only for justified cross-feature state. |
| Dashboard styles/navigation diverge | Use approved shared tokens and primitives with separate role-appropriate shells. |
| Folder restructuring breaks current routes/content editor | Inventory first, migrate one responsibility at a time, keep aliases and run route/editor regression tests. |
| UI appears complete but uses fake/local-only data | Clearly mark mock mode, track backend dependency, prevent production readiness claims until integrated end to end. |
| Academic session transition overwrites prior records | Version sessions and treat transition as a separate approved workflow; test historical reads and immutable prior data. |
| Shared components become over-generalized | Extract only after repeated real usage; keep feature-specific behavior inside feature modules. |
| Backend delay creates rework in UI | Contract-first schemas and fixtures; avoid component-specific guesses about response and error shapes. |

## Definition of done for each feature

A feature is done only when all applicable items below are verified:

- Product behavior and acceptance criteria are approved and implemented in the correct feature/module.
- Frontend/backend contracts and permission vocabulary agree; API security is independently enforced.
- Tenant isolation, role authorization, lifecycle/state transitions and conflict-of-interest rules have focused tests.
- Loading, empty, validation, success, error, denied, retry and recovery states are explicit; no silent fallback disguises failure.
- Responsive behavior, keyboard operation, accessible labels/focus and appropriate contrast are checked.
- Focused tests, cross-feature regression, lint and production build pass for the touched areas.
- Mock/demo data is not represented as production behavior.
- Audit, notification, data retention and privacy behavior is addressed where the feature handles sensitive or privileged actions.
- Documentation, route/API inventory and task status are updated; migration, rollback and operational ownership are understood.
- Review is complete and no unrelated, generated or sensitive files are included in the change.

## Documentation and governance

The master plan is the product roadmap. Supporting documents should explain current approved technical decisions and workflows, not duplicate this entire roadmap. Create them when the underlying audit or decision is ready, not as empty placeholders.

Proposed documentation ownership:

| Document area | Responsibility |
| --- | --- |
| `docs/architecture/` | Frontend/backend boundaries, multi-tenant design, identity/session, API contracts and data decisions. |
| `docs/frontend/` | Verified frontend baseline, design system, route map, component standards, state management and frontend testing. |
| `docs/workflows/` | Onboarding, admin activation, memberships, institution setup, academic operations and academic-session transition. |
| `docs/security/` | Role/permission matrix, tenant isolation controls and security test plan. |
| `docs/adr/` | Approved architecture decisions, consequences and migration path. |
| `docs/delivery/` | Development/review workflow, release checklist and rollback guidance. |

Use one task tracker as execution state. The master plan remains stable product scope; phase tracker records status/blockers; individual issues define bounded implementation tasks; ADRs record accepted choices; release notes describe shipped and known-limitation behavior. Update docs in the same change when routes, API contracts, permissions or workflows change.

## Cross-phase traceability and final acceptance

Maintain a traceability table with one row per approved requirement:

| Field | Required content |
| --- | --- |
| Requirement ID | Stable identifier and source/workflow section. |
| Product layer | Public, governance, multi-tenant, institutional admin, academic operations or reliability. |
| Owning phase/feature | Phase and source module(s). |
| API/data contract | Endpoint/schema/transition/permission definition, or explicit pending decision. |
| Frontend surface | Route, page and shell, or explicit backend-only requirement. |
| Security/privacy | Tenant scope, permission, evidence/PII handling, audit and retention implications. |
| Tests | Unit/API integration/E2E/accessibility or approved manual check that proves it. |
| Status/blocker | Pending, in progress, blocked, accepted; include decision/task reference. |

The program is ready for engineering sign-off only when the original requirements remain traceable; multi-tenant identity/membership and server-authoritative authorization are explicit; current code is audited before broad refactoring; frontend feature ownership and design standards are clear; onboarding, activation, setup, operations and lifecycle screens/states are specified; database/provider decisions are approved or clearly block dependent work; academic-session history is protected; critical journeys and cross-tenant failures have tests; Git and review rules are actionable; and release/rollback ownership is assigned. A roadmap item is not complete because its folder, mock page or dashboard card exists.
