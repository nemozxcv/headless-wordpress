# HeadlessWP Frontend

The Next.js application for the HeadlessWP hybrid WordPress + React framework.

## Local development

Run from this directory:

```powershell
npm ci
npm run dev
```

Frontend: http://localhost:3000

WordPress GraphQL endpoint: http://localhost:8080/graphql

Environment variables are documented in `.env.example`. Copy it to `.env.local` for a local installation. Never commit `.env.local`.

## Validation

```powershell
npm run typecheck
npm run lint
npm run build
```

See the repository-root `README.md` for the full architecture and Docker setup.
