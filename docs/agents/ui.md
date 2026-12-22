# Components and design

## Components

- React is only for forms (the contact form, later the membership application). Anything else that has to react in the browser is an Astro component with a small script.
- Epic #96 moves the rest: until then there are React versions next to Astro ones and in `packages/ui`. Use the Astro version, never add a React one, and delete a React version together with its last user.
- `packages/ui` holds the design tokens, the fonts and the theme basics. A component goes there only when the website and the later dashboard really both use it. The apps import the package through the workspace dependency; Tailwind needs an `@source` entry for it.
- The React form fields and the submit button live in `apps/web/src/components/forms`. Import them from their files.
- The props of an Astro component are its `interface Props`. React components are function declarations with named exports.
- The look of a button comes from `getButtonClasses` (`@hsv-web/ui/button-classes`), shared by `ButtonLink` (Astro) and the `Button` of the forms (React).
- Astro follows the whitespace rules of JSX (`compressHTML`): a line break between elements is no space, write `{' '}` where one is needed.
- To find out whether a slot has content use `renderSlot`, because `Astro.slots.has` is also true for a slot that renders nothing.
- Types that a `.ts` file needs, and logic that can be tested without a component, go into a `.ts` file.

## Pages

- Pages use `apps/web/src/layouts/page-layout.astro`, which loads header and footer from Sanity. The opening of a page is `PageHero`.
- `/komponenten` shows every component and exists only in `pnpm run dev`; add new components there.

## Design tokens

- `packages/ui/src/styles/tokens.css` holds the design tokens of corporate design 2027. The Tailwind default colors, radii and shadows are off.
- Use the semantic colors (`bg-surface`, `text-heading`, …), they carry a light and a dark value; the palette (`blue-500`) and the `night` colors look the same in both themes. The theme follows the system unless `data-theme` on the root element forces one.
- A new foreground color goes into the contrast pairs in `tokens.test.ts`.
- Header, hero and footer are dark blue in both themes. They use the `night-area` utility, which switches the semantic colors inside to their dark values, so components need no variant for dark areas.
