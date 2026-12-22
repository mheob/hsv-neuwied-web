/// <reference path="../.astro/types.d.ts" />

// `astro check` knows the props of every component. The linter cannot read `.astro` files, so for the
// imports in tests it only gets this.
declare module '*.astro' {
	import type { AstroComponentFactory } from 'astro/runtime/server/index.js';

	const component: AstroComponentFactory;
	export default component;
}
