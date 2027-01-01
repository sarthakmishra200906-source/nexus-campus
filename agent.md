# Agent handoff: Nexus Campus

## Product

Nexus Campus is a multi-institute schedule management system for institute communities. Each approved institute has a distinct portal URL and its own institute-scoped users.

## Current user flow

1. A visitor reviews the public landing page, role-specific portal capabilities, and informational payment model, then submits an institute application.
2. A super admin reviews the application, approves it, and receives an institute-specific sign-in link and initial institute-admin credentials.
3. The institute admin signs in through that link and issues student, teacher, or batch-coordinator credentials.
4. The account role determines the workspace shown after sign-in. The student portal has schedule, calendar, exam, and teacher views, including a seven-day upcoming-class view. Teachers have class and exam schedules, a seven-day upcoming-class view, syllabus progress tracking, and a demo leave form. Batch coordinators can switch between a teacher workspace and a management workspace for their program, where they review syllabus progress, plan extra classes, and decide teacher leave requests. A coordinator can request leave from the institute admin, who can approve or decline with a message. Regular admin and helpdesk workspaces remain work in progress.
5. An institute admin can download the timetable workbook template, upload a workbook, preview validation, and publish its classes, exams, and student mappings to role-specific views.

## Frontend schedule import

- The workbook contains `Classes`, `Exams`, and `Students` sheets. Keep the template's sheet names and first-row headers; the template includes field instructions.
- Student rows map sign-in email to program, section, and year. Teacher and coordinator emails can be included for reliable assignment matching.
- Imports are demo-only: parsed schedules are persisted in browser local storage scoped to the institute slug and are not uploaded to the API. Sample schedules remain the fallback when no workbook has been imported.
- The shared responsive role portal shell is `Frontend/nexus-campus-app/src/shared/components/layout/PortalLayout.jsx`; shared theme tokens live in `src/shared/theme.js`. Admin dashboards and the website content editor use the same persisted light/dark mode.
- Loading layouts are selected by route or active view in `src/shared/components/layout/TransitionFeedback.jsx`. Keep each placeholder shaped like its destination; schedule views use a six-day timetable grid, while workbook import uses a spreadsheet preview.
- Landing-page defaults and schema are `src/config/siteConfig.json`, `src/config/siteConfig.js`, and `src/config/siteConfigValidation.js`. Keep marketing copy and hero actions editable through `/admin/content`.
- The payment section is informational only: describe the proposed initial institute payment and credentials, fixed monthly student capacity, and per-student growth adjustment. Do not add prices, final terms, payment-provider claims, or processing behavior until these are supplied and implemented.

## Frontend map

- `Frontend/nexus-campus-app/src/app` — application shell and routes
- `src/config` — bundled public-site content and validation
- `src/features/landing` and `src/features/public` — public pages
- `src/features/auth` — session context, sign-in, and route protection
- `src/features/admin` — super-admin access management and website content editor; regular admin workspace is WIP
- `src/features/institute` — registration, institute portal, and institute-admin account issuance
- `src/features/student` — student dashboard with sample class and exam timetables
- `src/features/teacher` — sample multi-program teaching timetable, exam duties, sequential syllabus tracking, and local demo leave requests
- `src/features/batch-coordinator` — teacher workspace plus batch management, syllabus overview, extra-class planning, and coordinator leave applications
- `src/features/institute` — institute-admin portal, account issuance, and coordinator leave-request inbox
- `src/features/timetable` — workbook import, validation, demo persistence, and role schedule mapping
- `src/features/helpdesk` — work-in-progress helpdesk page
- `src/shared` — reusable portal layout, components, theme, and deployment-aware app URL helper

## Backend context

`Backend/nexus-campus-api` is the temporary local Express/MongoDB API used to exercise registration, approval, authentication, and institute-scoped credentials. Super-admin seed credentials and connection secrets belong in the ignored local `.env`; never copy them into source, documentation, or client code.

## Important boundaries

- Keep landing-page content configurable rather than hardcoding copy in the rendering components. Redesigns requested by the user may change the existing visual design, but preserve the content editor and validation contract.
- Institute sign-in uses `/institutes/:slug/login`. Keep the slug check on the API and the portal route so accounts cannot cross institute boundaries.
- Student and teacher schedules are mock frontend data. Syllabus progress, extra-class plans, and leave requests use browser local storage scoped by institute; they are not persisted by the API.
- Keep regular admin and helpdesk pages as work in progress until requested.
- Keep frontend documentation focused on frontend usage and structure. Do not add backend progress updates to README files.

## Local commands

Frontend, from `Frontend/nexus-campus-app`:

```powershell
npm run dev
npm run lint
npm run build
```

Temporary API, from `Backend/nexus-campus-api`:

```powershell
npm run dev
npm test
```
