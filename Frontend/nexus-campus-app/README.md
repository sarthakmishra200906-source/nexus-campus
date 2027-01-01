# Nexus Campus Frontend

The frontend is a React application built with Vite, React Router, and Tailwind CSS. It provides the public landing page, institute application flow, authenticated platform and institute routes, and role-specific workspaces.

## Development

```powershell
npm install
npm run dev
```

Vite prints the local URL (normally `http://localhost:5173`).

## User paths

- `/` — public landing page; **Institute** opens the registration form and **Admin** opens platform sign-in.
- `/institute/register` — submit an institute application for super-admin review.
- `/admin/login` — sign in with platform credentials issued by a super admin.
- `/admin` — super-admin dashboard; regular admin accounts see a work-in-progress page.
- `/admin/content` — super-admin-only website content editor with a live preview and light/dark mode.
- `/institutes/:slug/login` — institute-scoped sign-in link shared with the institute and its users.
- `/institutes/:slug/portal` — protected institute portal. The account role selects the institute-admin, student, teacher, or batch-coordinator workspace.
- `/helpdesk` — protected helpdesk work-in-progress page.

Institute approval creates a name-based slug and initial institute-admin credentials. Institute admins can issue credentials for students, teachers, and batch coordinators. Their credentials are checked against the institute slug in the sign-in URL; users do not choose a role on the login form.

## Student and staff demos

- The student portal has sample or imported classes, a calendar, a seven-day upcoming-class view, weekly and exam timetables, teacher details, and batch-coordinator contact details.
- The teacher portal has sample or imported schedules with a seven-day upcoming-class view, exam-invigilation assignments, a syllabus tracker with sequential topic completion and six-day check-ins, and a leave application.
- Batch coordinators can switch between their teaching workspace and a separate management workspace for their program. The management workspace includes class and teacher directories, imported program schedules, syllabus progress, extra-class planning with qualification/availability/workload checks, teacher leave decisions, and a leave application to the institute administrator.
- Institute admins can review coordinator leave requests and respond with a decision message.
- Institute admins can upload the Excel timetable workbook, preview and validate it, then publish classes, exams, and student-to-program mappings to the matching role views.
- The workbook uses `Classes`, `Exams`, and `Students` sheets; the institute admin can download a template from **Timetable & roster**. Student rows are matched by sign-in email, while teacher and coordinator assignments use their email when supplied.
- Imported schedules and rosters are stored in browser local storage for the current institute only; the workbook is not uploaded to the API. Without an import, the portals use sample schedule data. Syllabus progress, extra-class plans, and leave requests remain local demo workflows.
- Regular admin and helpdesk workspaces are still work in progress.

## Shared portal layout

Student, teacher, batch-coordinator, and institute-admin workspaces use the reusable responsive shell in `src/shared/components/layout/PortalLayout.jsx`. It provides role-specific navigation, account controls, light/dark mode, mobile navigation, and a top progress bar with a skeleton on workspace-tab and schedule-filter changes. Route changes, coordinator workspace switches, and admin content tabs use the same feedback. Pass `isLoading` to keep a transition skeleton visible while view data loads; progress bars stop advancing after eight seconds even if loading continues. Shared transition behavior lives in `src/shared/hooks/useTransitionProgress.js` and `src/shared/components/layout/TransitionFeedback.jsx`. Theme tokens are maintained in `src/shared/theme.js`.

## Website content and theme

The bundled defaults are in `src/config/siteConfig.json`. A super admin can edit the landing page, hero actions, informational payment model, navigation, and public-page content at `/admin/content`; the editor previews changes before saving. Content is rendered as text, while visual styles and theme tokens are maintained in `src/shared/theme.js` and the relevant components. The payment section describes the proposed initial institute setup, monthly student capacity, and enrollment growth only: prices, terms, and payment processing are not available yet. If the API is unavailable, the public site falls back to bundled content.

Loading placeholders are selected by route or active workspace view in `src/shared/components/layout/TransitionFeedback.jsx`. Timetable views use a six-day spreadsheet-style grid, and the institute workbook importer uses a roster-preview table shape instead of the generic dashboard placeholder.

## Source layout

- `src/app` — application shell and route definitions
- `src/config` — bundled website content and validation
- `src/features/admin` — super-admin dashboard and content editor
- `src/features/auth` — session context, login pages, and route guard
- `src/features/institute` — application form, institute portal, account management, and coordinator leave-request inbox
- `src/features/landing` — landing-page sections, including the informational payment-model section
- `src/features/public` — contact, FAQ, privacy, and terms pages
- `src/features/student` — student dashboard, calendar, and timetable
- `src/features/teacher` — teacher dashboard, class timetable, exam duties, syllabus tracking, and demo leave requests
- `src/features/batch-coordinator` — teaching and management workspaces, syllabus overview, teacher directory, and extra-class planner
- `src/features/timetable` — workbook template, parsing and validation, institute-scoped browser storage, schedule mapping, and import UI
- `src/features/helpdesk` — work-in-progress helpdesk page
- `src/shared` — shared portal layout, components, transition hooks, theme, and app URL helpers

## GitHub Pages

The production Vite base and React Router basename support the `/nexus-campus/` project URL. GitHub Pages serves the static frontend; sign-in and saved content require the app's configured API.

## Checks

```powershell
npm run lint
npm run build
```
