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

Use **Save content** to write changes to `Frontend/nexus-campus-app/src/config/siteConfig.json`. Review that file in Git and commit the desired changes. The editor and its local write endpoint are development-only; they are not a production CMS and do not have user authentication.

Content and internal link paths are configurable. Tailwind styles and image assets remain code-managed in the frontend source.

## Checks

Run these from `Frontend/nexus-campus-app`:

```powershell
npm run build
npm run lint
```
