# Testing

- Import `describe`, `it` and `expect` from `vite-plus/test`. Every workspace has its own `vitest.config.ts`; the one of `apps/web` goes through `getViteConfig` of Astro, so tests can import `.astro` files.
- Tests of Astro components use `renderAstro` (`apps/web/src/test/render-astro.ts`), the only place that touches the experimental Container API.
- Tests run in Node. What a form does in the browser is tested in a file that starts with `// @vitest-environment jsdom`.
- Logic that can be tested without a component goes into a `.ts` file and is tested there.
- The linter cannot read `.astro` files and gets a general type for them from `apps/web/src/env.d.ts`. `astro check` knows the real props.
