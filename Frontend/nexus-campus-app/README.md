# Nexus Campus Frontend

The frontend is a React application built with Vite, React Router, and Tailwind CSS. It provides the public landing page, institute application flow, authenticated platform and institute routes, and work-in-progress role pages.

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
- `/admin/content` — super-admin-only website content editor.
- `/institutes/:slug/login` — institute-scoped sign-in link shared with the institute and its users.
- `/institutes/:slug/portal` — protected institute portal. The account role selects the institute-admin dashboard or the student, teacher, and batch-coordinator work-in-progress page.
- `/helpdesk` — protected helpdesk work-in-progress page.

Institute approval creates a name-based slug and initial institute-admin credentials. Institute admins can issue credentials for students, teachers, and batch coordinators. Their credentials are checked against the institute slug in the sign-in URL; users do not choose a role on the login form.

## Website content and theme

The bundled defaults are in `src/config/siteConfig.json`. A super admin can edit the landing-page and public-site content at `/admin/content`. Content is rendered as text; visual styles and theme tokens are maintained in `src/shared/theme.js` and the relevant components. If the API is unavailable, the public site falls back to bundled content.

## Source layout

- `src/app` — application shell and route definitions
- `src/config` — bundled website content and validation
- `src/features/admin` — super-admin dashboard and content editor
- `src/features/auth` — session context, login pages, and route guard
- `src/features/institute` — application form, institute portal, and account management
- `src/features/landing` — landing-page sections
- `src/features/public` — contact, FAQ, privacy, and terms pages
- `src/features/student`, `src/features/teacher`, `src/features/batch-coordinator`, `src/features/helpdesk` — role-specific workspace entry pages
- `src/shared` — shared components, layout, theme, and app URL helpers

## GitHub Pages

The production Vite base and React Router basename support the `/nexus-campus/` project URL. GitHub Pages serves the static frontend; sign-in and saved content require the app's configured API.

## Checks

```powershell
npm run lint
npm run build
```
