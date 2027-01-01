# Nexus Campus

Nexus Campus is a multi-institute schedule management system being built for institute communities. The React frontend is in `Frontend/nexus-campus-app`.

## Run the frontend

From the repository root:

```powershell
cd .\Frontend\nexus-campus-app
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## Frontend access paths

- `/` — public landing page and institute application entry point
- `/admin/login` — platform sign-in; super admins manage access and website content
- `/institute/register` — submit an institute application
- `/institutes/:slug/login` — institute-specific sign-in link issued after approval
- `/institutes/:slug/portal` — protected institute workspace; the signed-in account's role selects its page
- `/helpdesk` — protected helpdesk workspace

The institute admin can issue student, teacher, and batch coordinator credentials. The student portal includes sample schedule views. The teacher portal includes sample multi-program timetables, exam duties, and a leave request form; batch coordinators can review those demo requests. Regular admin and helpdesk workspaces are still in progress. Teacher schedules are frontend demo data, and leave requests are stored in browser local storage rather than sent to the API.

The public landing page describes the student, teacher, coordinator, and institute-admin workspaces, with an informational overview of the proposed enrollment-based payment model. Prices and payment processing are not available yet. Super admins can edit the landing-page and public-site copy, including the payment overview, at `/admin/content`.

## Frontend layout and checks

The frontend is organized by feature under `Frontend/nexus-campus-app/src/features`; shared layout, UI, URL helpers, and theme tokens are under `src/shared`. See [the frontend README](Frontend/nexus-campus-app/README.md) for the detailed layout and routes.

Run these from `Frontend/nexus-campus-app`:

```powershell
npm run lint
npm run build
```

## GitHub Pages

The `main` branch has a GitHub Actions workflow at `.github/workflows/deploy-pages.yml`. Configure **Settings → Pages → Build and deployment → Source → GitHub Actions** to publish the static frontend. Sign-in and saved content require the app's configured API; GitHub Pages alone serves the public frontend.
