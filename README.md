# HSV Neuwied web

The website of the Heimatsportverein Neuwied 2014 e.V. A pnpm and Turborepo monorepo with Astro and Sanity as the CMS, hosted on Cloudflare.

## Structure

| Path | Purpose |
| --- | --- |
| `apps/web` | The public website (Astro, German only, ready for a second language) |
| `apps/studio` | The Sanity Studio with the content types, for the editorial team |
| `packages/ui` | Design tokens, fonts and theme basics, shared by the website and a later dashboard |
| `packages/shared` | Domain logic without a UI, such as the youth age classes per season |

A dashboard (`apps/dashboard`, TanStack Start) will join `apps/` later.

## Getting started

You need Node.js (see `.node-version`) and pnpm (see `packageManager` in `package.json`).

```bash
pnpm install
pnpm run dev
```

## Commands

Run these from the repository root.

```bash
pnpm run dev          # all apps
pnpm run build
pnpm run lint         # lint:fix autofixes
pnpm run format       # format:check only verifies
pnpm run typecheck
pnpm run test
pnpm run cve          # audit the lock file
pnpm run changeset    # describe a change for the changelog
```

Git hooks come from Vite+ (`.vite-hooks`): staged files are formatted and linted before a commit, the commit message is checked against Conventional Commits, and the audit, format check, typecheck and tests run before a push. Skip them with `VP_GIT_HOOKS=0`.

## Operations

How to run the website and what to do when something breaks: [`docs/operations-guide.md`](docs/operations-guide.md) (German).

## Changelog

Changes that belong in the changelog get a changeset (`pnpm run changeset`). All packages are private and never published; `pnpm run version` only bumps versions and writes `CHANGELOG.md`.

## Hosting

The site is a static build served by Cloudflare Workers (static assets, see `apps/web/wrangler.jsonc`). Only `/api/*` runs server code, which sends mails and stores membership applications through the club's Microsoft 365 (see [`apps/web/README.md`](apps/web/README.md)). Production stays on `https://hsv-neuwied-web.alex-boehm.workers.dev` until the launch moves the domain.

```bash
pnpm --filter @hsv-web/web run preview:worker   # build and run locally in the Workers runtime
pnpm --filter @hsv-web/web run deploy           # build and deploy, needs a Cloudflare login
```

Previews and production deployments normally come from Cloudflare Workers Builds, which watches this repository: every branch gets a preview URL, `main` is deployed to production.
