# AGENTS.md

Guidance for coding agents in this repository. It is the website of the Heimatsportverein Neuwied 2014 e.V., a German sports club: an Astro site in a pnpm and Turborepo monorepo (`apps/web`, `apps/studio`, `packages/ui`, `packages/shared`) with Sanity as the CMS. A TanStack Start dashboard follows later.

This file is loaded into every session, so keep it small. A detail that matters only for one area goes into its file in `docs/agents/`.

## Commands

Run these from the repository root; they fan out to the workspaces through Turbo.

```bash
pnpm run dev
pnpm run build
pnpm run lint          # lint:fix autofixes
pnpm run format        # oxfmt via Vite+ (format:check only verifies)
pnpm run typecheck     # astro check and tsc
pnpm run test
pnpm run cve           # cve-lite audit
pnpm run changeset     # changelog entry
```

## Rules for every change

- Components are Astro components in `apps/web/src/components`; React is only for forms.
- No visible text in the code of a page: content comes from Sanity, the few texts of the code from `apps/web/src/i18n/de.ts`. The site is German only for now, but everything must be ready for a second language.
- No trackers, no cookies, no embeds: the site needs no cookie banner.
- Dependencies go through the catalog in `pnpm-workspace.yaml`.
- Files in kebab-case; camelCase for variables and functions, PascalCase for types and components.
- Commits follow Conventional Commits (commitlint). Pull requests close their issue with `Closes #N`.

## Where the details live

- Read [docs/agents/ui.md](docs/agents/ui.md) when you touch a component, a page, a layout, a style or a design token.
- Read [docs/agents/content.md](docs/agents/content.md) when you touch a visible text, a query, a content type or anything in `apps/studio` or `packages/shared`.
- Read [docs/agents/testing.md](docs/agents/testing.md) when you write or change tests.
- Read [docs/agents/server-and-hosting.md](docs/agents/server-and-hosting.md) when you touch `apps/web/src/server`, a form, mails, `wrangler.jsonc` or the deployment.
- Read [docs/agents/tooling.md](docs/agents/tooling.md) when you touch a dependency, an environment variable, a config file, a Git hook, a workflow or a finding of Sonar or Snyk.
