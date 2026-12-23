import { describe, expect, it } from 'vite-plus/test';

import { sitePages } from './site-pages.ts';

describe('pages with a fixed address', () => {
	it('have an id and a path of their own', () => {
		expect(new Set(sitePages.map(({ id }) => id)).size).toBe(sitePages.length);
		expect(new Set(sitePages.map(({ path }) => path)).size).toBe(sitePages.length);
	});

	it('have German addresses without a trailing slash', () => {
		const paths = sitePages.map(({ path }) => path).filter((path) => path !== '/');

		expect(paths.every((path) => /^(?:\/[a-z]+(?:-[a-z]+)*)+$/u.test(path))).toBe(true);
	});
});
