# Nexus Campus Frontend

The Nexus Campus frontend uses React, Vite, React Router, and Tailwind CSS.

## Development

```powershell
npm install
npm run dev
```

Vite prints the local URL (normally `http://localhost:5173`).

## Local content editor

Open `/admin` on the local Vite URL. It edits landing-page sections, Navbar and Footer content, Contact, FAQ, and Privacy Policy. Saving writes structured data to `src/config/siteConfig.json`; Vite refreshes the running site when the file changes.

The editor and `/__dev-config` write endpoint only run in development and accept local requests. Do not expose this workflow as a production admin portal.

Content fields render as text; they do not accept HTML or Tailwind classes. Edit visual styling in `src/shared/theme.js` and the relevant component classes. Review the JSON diff before committing content edits.

## Authentication screens

The Navbar provides separate Login and Register role links for students, teachers, and batch coordinators. They reuse one role-aware auth page without asking users to select their role again. The forms include password visibility controls and client-side password confirmation. Optional `onLogin({ role, email, password })` and `onRegister({ role, name, email, password })` props are the backend integration seam. Handlers should resolve only on success and reject with an `Error` on failure. Without `onLogin`, the login form provides a frontend-only preview: it derives a greeting from the email and opens the work-in-progress page, without authenticating, sending, or storing credentials. Registration requires an `onRegister` handler.

## GitHub Pages deployment

The repository workflow builds this app from `main` and deploys `dist` to GitHub Pages. The production Vite base and React Router basename are configured for the `/nexus-campus/` project URL, and the build creates a `404.html` fallback for direct visits to client-side routes.

Enable **Settings → Pages → Build and deployment → Source → GitHub Actions** in the repository. The deployed frontend does not include the local `/admin` editor or its write endpoint; hosted editing would require a separately secured backend or CMS.

## Source layout

- `src/app`: app shell and routes
- `src/config`: website content defaults and validation
- `src/features/auth/components`: reusable auth form controls
- `src/features/auth/pages`: shared role-aware login/register page
- `src/features/portals/pages`: shared portal placeholder until role dashboards are built
- `src/features/landing`: landing-page sections
- `src/features/public`: public information pages
- `src/features/admin`: local development content editor
- `src/shared`: reusable UI, layout components, and theme tokens

## Checks

```powershell
npm run lint
npm run build
```
