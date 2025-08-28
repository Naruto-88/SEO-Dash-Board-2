SEO Analytics Dashboard (GA4 + GSC)

Overview

Full-stack web app to visualize Google Analytics 4 (GA4) and Google Search Console (GSC) metrics, with PDF/CSV export. Tech stack: React + Vite + TypeScript + TailwindCSS, TanStack Query, Recharts, Node.js + Express (TypeScript), googleapis, jsPDF + html2canvas, PapaParse.

Monorepo Layout

- app/client: React frontend (Vite)
- app/server: Express backend (TypeScript)

Features

- Google OAuth 2.0 server-side code flow (refresh tokens stored server-side)
- GA4: properties, metrics time series + totals, top events, top pages
- GSC: sites, overview (totals + time series), top queries, top pages
- Dashboard with filters (date ranges, GA4 property, GSC site), KPI cards, charts, tables
- Export: PDF (jsPDF + html2canvas) and CSV (PapaParse); multiple CSVs zipped
- Quality: ESLint, Prettier, basic tests

Prerequisites

- Node.js 18+
- Google Cloud project with OAuth consent screen configured

Google Cloud Setup

1) Enable APIs:
   - Analytics Data API
   - Search Console API

2) Create OAuth 2.0 Client (Web application):
   - Authorized redirect URI: http://localhost:4000/api/auth/google/callback

3) Add test users on the OAuth consent screen (for External type)

4) Configure environment files:
   - Copy app/server/.env.example to app/server/.env and fill values
   - Copy app/client/.env.example to app/client/.env

Server .env

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=http://localhost:4000/api/auth/google/callback
SESSION_SECRET=change_me
PORT=4000

Client .env

VITE_API_BASE=http://localhost:4000

Install & Run (Dev)

1) Install dependencies at repo root (workspaces):
   npm install

2) Start dev servers concurrently:
   npm run dev

This runs:
- Server at http://localhost:4000
- Client at http://localhost:5173

Build

- Client: npm run build:client
- Server: npm run build:server

Testing

- Client tests: npm run test:client
- Server tests: npm run test:server

Security Notes

- Secrets are never exposed to the client.
- Tokens (access + refresh) are stored on the server, bound to the user session.

Export

- PDF: Captures the dashboard area including filters, KPIs, charts, and tables.
- CSV: Exports GA4 and GSC datasets separately and bundles into a zip when multiple files are generated.

Acceptance

- OAuth completes; /api/auth/status returns connected: true with user email
- GA4 properties and GSC sites populate dropdowns
- Filters update KPIs, charts, tables
- Exports produce correct data

# SEO-Dash-Board-2
