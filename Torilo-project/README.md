# Frontend — React + Vite + Tailwind CSS

Frontend storefront and admin dashboard for the Electronics & Gadgets E-Commerce platform. See [../README.md](../README.md) for full-stack architecture, `.env` configuration, and API endpoints.

## Quick Start

```powershell
npm install
npm run dev
```

`npm run dev` starts both the Vite client (`http://localhost:5173`) and the sibling Django backend (`..\Djangobackend`, port `8000`).

## Scripts

- `npm run dev` — Start Django backend + Vite frontend together
- `npm run dev:client` — Start Vite frontend only
- `npm run server` — Start Django backend only (`..\Djangobackend`)
- `npm run migrate` — Run Django migrations
- `npm run lint` — Run ESLint
- `npm run build` — Build production bundle into `dist/`
