# Tooling, dependencies and CI

## Dependencies

- Every external dependency resolves through the default catalog in `pnpm-workspace.yaml`; manifests reference it with `catalog:`. `catalogMode: strict` makes `pnpm add` / `vp add` write new dependencies there. Only workspace packages stay on `workspace:*`.
- The Vite+ toolchain entries (`vite`, `vite-plus`, `vitest`, `@vitest/coverage-v8`) move together and are re-pinned by `vp migrate`, not by hand.
- `minimumReleaseAgeExclude` holds `@mheob/*` and nothing else. pnpm adds an entry itself when an install hits a package that is too new; remove such entries and pick an older version instead.
- A dependency between workspace packages has to be declared in the dependent package's `package.json`, otherwise Turbo does not see it.
- TypeScript stays on 6 until the Astro language tools (`astro check`) support 7.
- Renovate does the version updates (`.github/renovate.json`), Dependabot only security updates.

## Configuration

- A new environment variable goes into the root `turbo.json` too (`globalEnv` or the matching task), otherwise Turbo hides it from the build.
- Git hooks live in `.vite-hooks` and are installed by `vp config` (the `prepare` script).
- The lint rule `import/exports-last` is off: exports stay next to their declaration.

## CI

- `Check` (format, typecheck, lint, test, build) is the gate; commit messages and the pull request title go through commitlint, `SonarQube` scans every pull request, Claude reviews are advisory.
- A change of documentation only (`*.md`, `docs/`) skips typecheck, lint, tests, build, coverage and Lighthouse, see `.github/actions/detect-changes`. Never filter a workflow with a required check by `paths`: an unreported check blocks the merge. Skip its steps instead.
- Kodiak merges green pull requests with squash (its config lives in `mheob/.github`). Never rename the labels `bot 🤖`, `deps 📦` and `major ⚠️`.
- A rule that misfires in Sonar is switched off in `sonar-project.properties`, never through "Accept" or "False positive" in the Sonar UI.
- Snyk reads its policy per project, so the ignores for `apps/web` live in `apps/web/.snyk`, each with a reason and an expiry date.

## Lighthouse

- `lighthouse.yml` measures the Cloudflare preview of every pull request on an emulated phone: five routes, one job each, the median of five runs. The table lands as one comment in the pull request and in the job summary, the full reports are artifacts of the run.
- Accessibility, best practices and SEO have to reach 100, otherwise `Lighthouse` fails. Performance (goal: 90) and the budgets for LCP, TBT and CLS only warn, because they vary between two runs on GitHub's machines. The check is not required, so it never blocks a merge.
- The routes are listed twice, in `apps/web/lighthouserc.cjs` and in the matrix of the workflow. `/angebote/g-jugend` comes from Sanity: when its address changes, change both.
- Cloudflare raises no deployment event. The workflow waits for the check `Workers Builds: hsv-neuwied-web` and reads the address of the preview from its summary.
- `is-crawlable` is skipped, because previews are served with `noindex`.
- By hand: start the workflow with an address, or run `LHCI_BASE_URL=<address> pnpm --filter @hsv-web/web run test:lighthouse`. Without a Chrome in the usual place, set `CHROME_PATH`.
