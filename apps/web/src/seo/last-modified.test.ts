import { describe, expect, it } from 'vite-plus/test';

import { getLastModified } from './last-modified.ts';

type Entry = Parameters<typeof getLastModified>[0][number];

function entry(id: string, type: Entry['type'], day: string, slug: string | null = null): Entry {
	// The generated type has one variant per type; the logic only reads these four fields.
	const document: unknown = { id, slug, type, updatedAt: `2026-${day}T00:00:00Z` };
	// oxlint-disable-next-line typescript/no-unsafe-type-assertion
	return document as Entry;
}

describe('last change of the pages', () => {
	const lastModified = getLastModified([
		entry('offersPage', 'offersPage', '01-01'),
		entry('d1', 'department', '02-01', 'judo'),
		entry('g1', 'group', '03-01', 'judo-kinder'),
		entry('newsPage', 'sectionPage', '05-01'),
		entry('n1', 'newsArticle', '04-01', 'sommerfest'),
		entry('p1', 'page', '06-01', 'impressum'),
	]);

	it('takes the newest document an overview shows', () => {
		expect(lastModified.get('/angebote')).toBe('2026-03-01T00:00:00Z');
		expect(lastModified.get('/aktuelles')).toBe('2026-05-01T00:00:00Z');
		expect(lastModified.get('/')).toBe('2026-04-01T00:00:00Z');
	});

	it('takes the document of a page of its own', () => {
		expect(lastModified.get('/angebote/judo-kinder')).toBe('2026-03-01T00:00:00Z');
		expect(lastModified.get('/aktuelles/sommerfest')).toBe('2026-04-01T00:00:00Z');
		expect(lastModified.get('/impressum')).toBe('2026-06-01T00:00:00Z');
	});

	it('leaves out what has no content', () => {
		expect(lastModified.has('/kontakt')).toBe(false);
	});
});
