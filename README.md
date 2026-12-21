# HSV Neuwied web

The website of the Heimatsportverein Neuwied 2014 e.V. A pnpm and Turborepo monorepo with Astro, later Sanity as the CMS, hosted on Cloudflare.

## Structure

| Path          | Purpose                                                                        |
| ------------- | ------------------------------------------------------------------------------ |
| `apps/web`    | The public website (Astro, German only, ready for a second language)           |
| `packages/ui` | Design tokens and React components shared by the website and a later dashboard |

A dashboard (`apps/dashboard`, TanStack Start) and the Sanity Studio will join `apps/` later.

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

## Changelog

Changes that belong in the changelog get a changeset (`pnpm run changeset`). All packages are private and never published; `pnpm run version` only bumps versions and writes `CHANGELOG.md`.
