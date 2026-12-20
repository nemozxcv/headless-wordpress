# HeadlessWP

**A reusable hybrid WordPress + Next.js framework by Full Stack Digitals.**

HeadlessWP uses WordPress as the CMS and Next.js/React as the custom frontend. Individual content entries can be assigned to React, Gutenberg or native Elementor rendering.

## Current implementation

- Docker Compose environment for WordPress and MariaDB.
- Full Stack Headless Core WordPress plugin v0.2.0.
- Rendering-mode metadata for React, Gutenberg and Elementor.
- WPGraphQL content queries and public route/status endpoints.
- Next.js 16 App Router frontend.
- Dynamic Page, Post and Project templates.
- WordPress-fed homepage and metadata.
- Next.js Cache Components with tagged public content caching.
- Local Elementor fallback redirects to native WordPress rendering.

Gutenberg currently uses the React content template; a structured Gutenberg block-to-React renderer is a later integration. Elementor currently redirects to the native WordPress frontend; same-domain reverse proxy integration is also planned.

## Local URLs

| Service | URL |
|---|---|
| Next.js frontend | http://localhost:3000 |
| WordPress | http://localhost:8080 |
| WordPress admin | http://localhost:8080/wp-admin |
| WPGraphQL | http://localhost:8080/graphql |
| Headless Core status | http://localhost:8080/wp-json/headless/v1/status |
| Route registry | http://localhost:8080/wp-json/headless/v1/routes |

## Update your existing local project from this ZIP

1. Stop the Next.js terminal with `Ctrl+C`.
2. Extract the ZIP contents directly into your existing `headlesswp` folder. Choose **Replace files** when Windows asks.
3. Do not delete `.env`, `apps/web/.env.local`, Docker volumes or your WordPress database.
4. Open the `headlesswp` folder in VS Code.
5. Run `.\START-HEADLESSWP.ps1` in the VS Code PowerShell terminal.

The ZIP excludes local environment files, `node_modules`, `.next`, WordPress uploads, database volumes and Git history. Existing Docker named volumes are not changed by file extraction.

## First-time setup

Requirements: Docker Desktop running, Node.js 20.9+, npm and VS Code.

1. Copy `.env.example` to `.env` and set local database passwords if `.env` does not exist.
2. Copy `apps/web/.env.example` to `apps/web/.env.local` if it does not exist.
3. Run `docker compose up -d` from the project root.
4. Complete WordPress installation at http://localhost:8080 if using a fresh database.
5. Install and activate WPGraphQL, Advanced Custom Fields, WPGraphQL for ACF and Elementor.
6. Activate **Full Stack Headless Core** under Plugins.
7. Run `npm ci` inside `apps/web` and then `npm run dev`.

## Start using VS Code

From the project root, run:

```powershell
.\START-HEADLESSWP.ps1
```

The launcher starts WordPress and MariaDB, installs frontend dependencies only when missing, and starts Next.js. Open http://localhost:3000 in Chrome.

Alternatively, use **Terminal → Run Task → HeadlessWP: Start full stack**.

## Useful commands

From project root:

```powershell
docker compose up -d
docker compose ps
docker compose logs -f wordpress
docker compose stop
```

From `apps/web`:

```powershell
npm ci
npm run dev
npm run typecheck
npm run lint
npm run build
npm run start
```

## Routes

- `/` — HeadlessWP overview and WordPress content listing.
- `/sample-page/` — WordPress Page React template.
- `/hello-world/` — WordPress Post React template.
- `/projects/example-project/` — Project template when a published Project exists.
- Elementor-assigned pages — redirect to WordPress for native local rendering.

## Data safety

`docker compose down` preserves named volumes by default. Do not run `docker compose down -v` unless you explicitly want to delete the local WordPress database and files. The ZIP does not contain your WordPress database or environment files.

## Repository

https://github.com/nemozxcv/headless-wordpress
