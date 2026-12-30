# Nexus Campus

Nexus Campus is a campus application repository. The frontend is a React app built with Vite and Tailwind CSS.

## Run the frontend

From the repository root:

```powershell
cd .\Frontend\nexus-campus-app
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## Edit website content locally

While the Vite development server is running, open `http://localhost:5173/admin` to edit:

- Landing-page hero slides, About, Features, and Why Nexus Campus sections
- Navbar brand, links, and role labels; footer tagline, links, and copyright
- Contact, FAQ, and Privacy Policy content
- Role-based Login and Register screens for students, teachers, and batch coordinators

Use **Save content** to write changes to `Frontend/nexus-campus-app/src/config/siteConfig.json`. Review that file in Git and commit the desired changes. The editor and its local write endpoint are development-only; they are not a production CMS and do not have user authentication.

Content and internal link paths are configurable. Tailwind styles and image assets remain code-managed in the frontend source.

Login and registration screens are frontend-only until backend handlers are connected. The login preview does not authenticate, send, or store credentials; registration requires a backend handler.

## Checks

Run these from `Frontend/nexus-campus-app`:

```powershell
npm run build
npm run lint
```

## Host on GitHub Pages

The `main` branch has a GitHub Actions workflow at `.github/workflows/deploy-pages.yml`. In the repository on GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. The workflow builds the frontend and deploys it whenever changes are pushed to `main`.

The project site URL will be `https://sarthakmishra200906-source.github.io/nexus-campus/`. The published site is the static frontend only; the local content editor is not available on GitHub Pages.
