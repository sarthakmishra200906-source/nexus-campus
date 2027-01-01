# Agent handoff: Nexus Campus

## Product

Nexus Campus is a multi-institute schedule management system for institute communities. Each approved institute has a distinct portal URL and its own institute-scoped users.

## Current user flow

1. A visitor opens the public landing page and submits an institute application.
2. A super admin reviews the application, approves it, and receives an institute-specific sign-in link and initial institute-admin credentials.
3. The institute admin signs in through that link and issues student, teacher, or batch-coordinator credentials.
4. The account role determines the workspace shown after sign-in. Student, teacher, batch coordinator, admin, and helpdesk workspaces are intentionally marked work in progress.

## Frontend map

- `Frontend/nexus-campus-app/src/app` — application shell and routes
- `src/config` — bundled public-site content and validation
- `src/features/landing` and `src/features/public` — public pages
- `src/features/auth` — session context, sign-in, and route protection
- `src/features/admin` — super-admin access management and website content editor; regular admin workspace is WIP
- `src/features/institute` — registration, institute portal, and institute-admin account issuance
- `src/features/student`, `src/features/teacher`, `src/features/batch-coordinator`, `src/features/helpdesk` — role-specific WIP entry pages
- `src/shared` — reusable components, theme, and deployment-aware app URL helper

## Backend context

`Backend/nexus-campus-api` is the temporary local Express/MongoDB API used to exercise registration, approval, authentication, and institute-scoped credentials. Super-admin seed credentials and connection secrets belong in the ignored local `.env`; never copy them into source, documentation, or client code.

## Important boundaries

- Preserve the existing landing-page design; add only the navigation or content changes needed for the access flow.
- Institute sign-in uses `/institutes/:slug/login`. Keep the slug check on the API and the portal route so accounts cannot cross institute boundaries.
- Do not build out role dashboards until requested; keep the specified pages as work in progress.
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
