# Components and design

## Components

- `apps/web/src/components` is grouped by topic: `base` (building blocks used everywhere), `layout` (frame and opening of a page), `media`, `club`, `offers`, `news`, `partners`, `membership` and `forms`. Only `types.ts` sits at the root. A new component goes into the folder of its topic.
- Imports within a folder start with `./`, all others with `#/` (`apps/web/src`, the subpath import in `package.json`), never `../`. Keep the file extension: plain Node needs it (`scripts/`).
- React is only for forms (the contact form, the membership application and its upload). Anything else that has to react in the browser is an Astro component with a small script.
- `packages/ui` holds only the design tokens, the fonts and the theme basics, without React. A component goes there only when the website and the later dashboard really both use it; Tailwind then needs an `@source` entry for the package.
- The forms, their React fields and the submit button live in `apps/web/src/components/forms`. Import them from their files.
- To pick one of very many options (countries) use `ComboboxField`, for a few `SelectField` or `RadioCardGroup`. A `TextField` with `readOnly` looks disabled, but its value belongs to the form.
- The application form creates its PDF in the browser with `apps/web/src/application` and transmits nothing; the signed application is handed in with `components/forms/upload`: `entries.ts` knows the fields and which questions appear, `check-entries.ts` the rules, `fill-application.ts` writes onto the club's PDFs in `assets/application`. The places are in `pdf-positions.ts`: look at the result after a change of a PDF. The countries in `countries.ts` are the list of the football association, word for word. Nothing a visitor enters may appear in an error or a log. The bank of a German IBAN comes from `assets/application/banks.json`, made from the quarterly file of the Bundesbank with `banks:update`, and the place of a postal code from `places.json`, made from GeoNames with `places:update` (CC BY 4.0, the form has to name the source). The workflow `update-lists.yml` runs both every week and opens pull requests. The form asks step by step (`components/forms/application/steps.ts`), but all steps stay mounted so that no entry gets lost.
- The props of an Astro component are its `interface Props`. React components are function declarations with named exports.
- The look of a button comes from `getButtonClasses` (`base/button-classes.ts`), shared by `ButtonLink` (Astro) and the `Button` of the forms (React).
- Astro follows the whitespace rules of JSX (`compressHTML`): a line break between elements is no space, write `{' '}` where one is needed.
- To find out whether a slot has content use `renderSlot`, because `Astro.slots.has` is also true for a slot that renders nothing.
- Types that a `.ts` file needs, and logic that can be tested without a component, go into a `.ts` file.

## Pages

- Pages use `apps/web/src/layouts/page-layout.astro`, which loads header and footer from Sanity. The opening of a page is `PageHero`.
- `/komponenten` shows every component and exists only in `pnpm run dev`; add new components there.

## Design tokens

- `packages/ui/src/styles/tokens.css` holds the design tokens of corporate design 2027. The Tailwind default colors, radii and shadows are off.
- Use the semantic colors (`bg-surface`, `text-heading`, …), they carry a light and a dark value; the palette (`blue-500`) and the `night` colors look the same in both themes. The theme follows the system unless `data-theme` on the root element forces one.
- Every slant is exactly `--slant-angle` (8 degrees). Build it from the angle (`skew`, `tan()` with container units, a gradient as mask), never from a fixed offset, which changes the angle with the size.
- A new foreground color goes into the contrast pairs in `tokens.test.ts`.
- Header, hero and footer are dark blue in both themes. They use the `night-area` utility, which switches the semantic colors inside to their dark values, so components need no variant for dark areas.
- The last section of a page keeps the background of the page, never `bg-surface-subtle`: in the dark theme that is the blue of the footer, and the two would run together.

## Motion

- Use the tokens of `tokens.css`, never own values: `duration-fast` (150 ms: hover, small icons), `duration-base` (250 ms: parts that open or move), `duration-slow` (400 ms: large areas, page changes) with `ease-standard`, `ease-enter` or `ease-exit`. In a `<style>` block they are `var(--transition-duration-base)` and `var(--ease-enter)`. A `transition-*` class alone already uses `fast` and `standard`.
- Move only `transform`, `opacity` and `clip-path` where possible; nothing may shift the layout. Nothing loops and nothing blocks a click. CSS first, a small script second, no animation library.
- The plain styles of an element are its final state; an animation starts `from` somewhere else. Never hide something with `opacity-0` and wait for an animation to show it, and never let the largest element of a page start invisible.
- With `prefers-reduced-motion: reduce` one rule in `tokens.css` switches off all transitions, animations, smooth scrolling and view transitions, so a component needs no `motion-safe:` for them. Two things the rule cannot catch: a state that moves without a transition (a card that is lifted on hover) goes behind `motion-safe:`, and a script must check the media query before it scrolls or animates and must not wait for `transitionend` or `animationend`.
- To test, turn on "reduce motion" in the system, or emulate it in the developer tools of the browser (Rendering, "Emulate CSS media feature prefers-reduced-motion"): nothing moves, content and function stay the same.
- A change of the page fades over (`@view-transition` in `styles.css`); the header has a name of its own and stays still. A script that uses `document.startViewTransition` names its elements only while it runs and leaves the rest of the page live, see `offers/offer-finder.ts`.
- A clickable card answers to hover and keyboard focus alike: `group-hover:` together with `group-has-focus-visible:`. Its photo grows inside its shape, its arrow moves.
- The hero opens with the slant and the stripes of the eyebrow (`layout/hero.astro`). After a change of the page the root element has the class `is-page-change` (set in `page-layout.astro`): an entrance animation that would move twice with the fade is off there.
