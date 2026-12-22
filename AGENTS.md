# AGENTS.md

Guidance for coding agents in this repository. It is the website of the Heimatsportverein Neuwied 2014 e.V., a German sports club: an Astro site in a pnpm and Turborepo monorepo (`apps/web`, `apps/studio`, `packages/ui`, `packages/shared`) with Sanity as the CMS. A TanStack Start dashboard follows later.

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

## Golden rules

### Monorepo

- Every external dependency resolves through the default catalog in `pnpm-workspace.yaml`; manifests reference it with `catalog:`. `catalogMode: strict` makes `pnpm add` / `vp add` write new dependencies there. Only workspace packages stay on `workspace:*`. The Vite+ toolchain entries (`vite`, `vite-plus`, `vitest`, `@vitest/coverage-v8`) move together and are re-pinned by `vp migrate`, not by hand.
- A dependency between workspace packages has to be declared in the dependent package's `package.json`, otherwise Turbo does not see it.
- A new environment variable goes into the root `turbo.json` too (`globalEnv` or the matching task), otherwise Turbo hides it from the build.
- TypeScript stays on 6 until the Astro language tools (`astro check`) support 7.
- Git hooks live in `.vite-hooks` and are installed by `vp config` (the `prepare` script).

### Code

- The site is German only for the MVP, but every visible text and content field must be ready for a second language. The texts that are part of the code live in `apps/web/src/i18n/de.ts` (source of truth, typed keys); other locales are partial and fall back to German. Pages read the locale with `getLocaleFromPathname` and call `useTranslations(locale)`; never hard-code a visible text in a page. German has no URL prefix, English will live under `/en/`.
- No trackers, no cookies, no embeds: the site needs no cookie banner.
- Components of the website are Astro components in `apps/web/src/components`. React is only for forms (the contact form, later the membership application); anything else that has to react in the browser is an Astro component with a small script. Epic #96 moves the rest: until then there are React versions next to Astro ones and in `packages/ui`. Use the Astro version, never add a React one, and delete a React version together with its last user.
- `packages/ui` holds the design tokens, the fonts and the theme basics. A component goes there only when the website and the later dashboard really both use it. Tailwind needs an `@source` entry for the package.
- The look of a button comes from `getButtonClasses` (`@hsv-web/ui/button-classes`), shared by `ButtonLink` (Astro) and the `Button` of the forms (React).
- Astro follows the whitespace rules of JSX (`compressHTML`): a line break between elements is no space, write `{' '}` where one is needed. To find out whether a slot has content use `renderSlot`, because `Astro.slots.has` is also true for a slot that renders nothing.
- Tests of Astro components use `renderAstro` (`apps/web/src/components/render-astro.ts`), the only place that touches the experimental Container API. Logic that can be tested without a component goes into a `.ts` file, and so do types that a `.ts` file needs.
- `packages/ui/src/styles/tokens.css` holds the design tokens of corporate design 2027. The Tailwind default colors, radii and shadows are off. Use the semantic colors (`bg-surface`, `text-heading`, …), they carry a light and a dark value; the palette (`blue-500`) and the `night` colors look the same in both themes. The theme follows the system unless `data-theme` on the root element forces one. A new foreground color goes into the contrast pairs in `tokens.test.ts`.
- Header, hero and footer are dark blue in both themes. They use the `night-area` utility, which switches the semantic colors inside to their dark values, so components need no variant for dark areas.
- Pages use `apps/web/src/layouts/page-layout.astro`, which loads header and footer from Sanity. The opening of a page is `PageHero`. `/komponenten` shows every component and exists only in `pnpm run dev`; add new components there.
- A `localeRichText` is shown with `RichText` (`apps/web/src/components/rich-text.astro`) and loaded with `richTextFields` from the queries. Every published `page` document gets its address from `pages/[slug].astro`.
- Domain logic without a UI lives in `packages/shared`. Youth teams store only their age class; season (from 1 July) and birth years come from `getSeason` and `getBirthYears`, never from a text somebody maintains.
- Files in kebab-case; camelCase for variables and functions, PascalCase for types and components. Function declarations for React components, named exports; the props of an Astro component are its `interface Props`.
- Commits follow Conventional Commits (commitlint). Pull requests close their issue with `Closes #N`.

### Content (Sanity)

- `apps/studio` holds the content types: documents in `src/documents`, shared objects in `src/objects`, all registered in `src/schema-types.ts`. Labels, hints and messages are German, names and comments English.
- A text the visitor reads is a `localeString`, `localeText` or `localeRichText`, stored as `{ de, en }`. German is required (`requireGerman`), English stays hidden until `isVisible` is set in `src/lib/languages.ts`; the site falls back to German. Proper names, addresses and slugs are not translated: English pages share the slug below `/en/`.
- A youth team stores only its age class (`G` to `A`), never birth years. Mail addresses are club addresses (`validateClubEmail`).
- Photos of children and topics of the board pass a four-eyes step (`src/lib/review.ts`). A document type with a `photo` or a rich text needs `reviewField` and `validateReview`. Roles and the step are described in `apps/studio/README.md`.
- Every text, link, button and photo a visitor sees comes from Sanity: `navigation` (header), `footer`, `homePage`, `membershipPage`, `offersPage` (also the labels all profiles share), `clubPage` (its board and contact persons come from `role`), `contactPage` (also the texts all contact forms share) and `sectionPage` (one per other overview page). Code keeps only names for screen readers, form labels and messages, the theme switch and the wording of computed values such as birth years and times.
- These documents exist exactly once, with a fixed id (`src/lib/singletons.ts`). The ids and paths of the pages are in `sitePages` of `@hsv-web/shared`. An entry of a menu or a button is a `siteLink`, never a plain URL to a page of the site.
- The website reads Sanity only while it is built, with the code in `apps/web/src/sanity`: queries in `queries.ts` (`defineQuery`), `localize` for the language, `resolveLink` for a `siteLink` (it returns nothing when the page is not published), `requireContent` for content no page works without. A new document type with its own page gets its address in `links.ts`. A page whose document is not published is not built (see `pages/angebote`), so it goes online together with the links to it.
- After a change of a query or of the schema run `pnpm --filter @hsv-web/studio run typegen` and commit `types.generated.ts`.
- The build of `apps/web` is not cached by Turbo, because the content can change without a change of the code.
- Published content depends on field names and stored values: rename or remove one only together with a migration.

### CI and automation

- `Check` (format, typecheck, lint, test, build) is the gate; commit messages and the pull request title go through commitlint, `SonarQube` scans every pull request, Claude reviews are advisory.
- Renovate does the version updates (`.github/renovate.json`), Dependabot only security updates, Kodiak merges green pull requests with squash (its config lives in `mheob/.github`). Never rename the labels `bot 🤖`, `deps 📦` and `major ⚠️`.
- A rule that misfires in Sonar is switched off in `sonar-project.properties`, never through "Accept" or "False positive" in the Sonar UI.
- Snyk reads its policy per project, so the ignores for `apps/web` live in `apps/web/.snyk`, each with a reason and an expiry date.

### Hosting

- The site is static and runs as Cloudflare Workers static assets (`apps/web/wrangler.jsonc`, `assets.directory` is `./dist`). Add the `@astrojs/cloudflare` adapter only when a page needs server code.
- Server code for the forms lives in `apps/web/src/server`. The Worker answers `/api/*` and leaves everything else to the static files. Mails go through `sendMail` (Microsoft 365, club addresses only); never log what a visitor entered. The contact forms only name an id of their recipient; the Worker looks the address up in `contact-recipients.json`, which the build writes from Sanity. The setup is described in `apps/web/README.md`.
- Previews and production come from Cloudflare Workers Builds (Git integration), not from a GitHub Actions workflow, so no Cloudflare token lives in this repository. Build settings there: root directory `/`, build command `pnpm run build`, deploy command `pnpm --filter @hsv-web/web exec wrangler deploy`.
- A webhook of Sanity starts a build through a deploy hook of Cloudflare after content is published or removed. Both are set up in the web interfaces, `apps/studio/README.md` describes the values. The URL of the hook is a secret and never goes into this repository.
- `minimumReleaseAgeExclude` holds `@mheob/*` and nothing else. pnpm adds an entry itself when an install hits a package that is too new; remove such entries and pick an older version instead.
- The lint rule `import/exports-last` is off: exports stay next to their declaration.
