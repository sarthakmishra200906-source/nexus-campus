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

## Source layout

- `src/app`: app shell and routes
- `src/config`: website content defaults and validation
- `src/features/landing`: landing-page sections
- `src/features/public`: public information pages
- `src/features/admin`: local development content editor
- `src/shared`: reusable UI, layout components, and theme tokens

## Checks

```powershell
npm run lint
npm run build
```
