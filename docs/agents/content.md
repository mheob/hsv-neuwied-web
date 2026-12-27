# Texts and content

## Texts in the code

- They live in `apps/web/src/i18n/de.ts` (source of truth, typed keys); other locales are partial and fall back to German. Pages read the locale with `getLocaleFromPathname` and call `useTranslations(locale)`. German has no URL prefix, English will live under `/en/`.
- Every text, link, button and photo a visitor sees comes from Sanity. Code keeps only names for screen readers, form labels and messages, the theme switch and the wording of computed values such as birth years and times.

## Content types

- `apps/studio` holds the content types: documents in `src/documents`, shared objects in `src/objects`, all registered in `src/schema-types.ts`. Labels, hints and messages are German, names and comments English.
- A text the visitor reads is a `localeString`, `localeText` or `localeRichText`, stored as `{ de, en }`. German is required (`requireGerman`), English stays hidden until `isVisible` is set in `src/lib/languages.ts`; the site falls back to German. Proper names, addresses and slugs are not translated: English pages share the slug below `/en/`.
- Every document with a page of its own has `searchField` (`search`). `apps/web/src/seo/meta.ts` builds title and description from it, with the name and the short text as fallback; pass `search` to `PageLayout`. Pass the page's `photo` too: link previews show it, without one they show `public/og-default.png`.
- Structured data lives in `apps/web/src/seo/structured-data.ts`; pass `breadcrumbs` and `structuredData` to `PageLayout`. It holds only facts a visitor can read on the website, and never a `Person`. Address, mail and founding year of the club are the field `club` of `contactPage`.
- Mail addresses are club addresses (`validateClubEmail`).
- Photos of children and topics of the board pass a four-eyes step (`src/lib/review.ts`). A document type with a `photo` or a rich text needs `reviewField` and `validateReview`. Roles and the step are described in `apps/studio/README.md`.
- These documents exist exactly once, with a fixed id (`src/lib/singletons.ts`): `navigation` (header), `footer`, `homePage`, `membershipPage`, `applicationPage` (the online form, `/mitglied-werden/antrag`), `uploadPage` (hands in the signed application, `/mitglied-werden/hochladen`), `offersPage` (also the labels all profiles share), `clubPage` (its board and contact persons come from `role`), `contactPage` (also the texts all contact forms share) and `sectionPage` (one per other overview page). The ids and paths of the pages are in `sitePages` of `@hsv-web/shared`.
- An entry of a menu or a button is a `siteLink`, never a plain URL to a page of the site. A link in a rich text has the same target fields (`linkTargetFields`).
- The departments deliver their content with `docs/content-templates.md` (German). Update it when a field they fill in changes.
- Published content depends on field names and stored values: rename or remove one only together with a migration.

## Content on the website

- The website reads Sanity only while it is built, with the code in `apps/web/src/sanity`: queries in `queries.ts` (`defineQuery`), `localize` for the language, `resolveLink` for a `siteLink` (it returns nothing when the page is not published), `requireContent` for content no page works without.
- A `localeRichText` is shown with `RichText` (`apps/web/src/components/base/rich-text.astro`) and loaded with `richTextFields` from the queries.
- Every published `page` document gets its address from `pages/[slug].astro`. A new document type with its own page gets its address in `links.ts`. A page whose document is not published is not built (see `pages/angebote`), so it goes online together with the links to it.
- After a change of a query or of the schema run `pnpm --filter @hsv-web/studio run typegen` and commit `types.generated.ts`.

## Domain logic

- Domain logic without a UI lives in `packages/shared`.
- A youth team stores only its age class (`G` to `A`), never birth years. Season (from 1 July) and birth years come from `getSeason` and `getBirthYears`, never from a text somebody maintains.
