import { describe, expect, it } from 'vite-plus/test';

import { download } from './download.ts';
import { newsArticle } from './news-article.ts';
import { role } from './role.ts';

describe('lists of the Studio', () => {
	it('show the date of a news article', () => {
		const line = newsArticle.preview.prepare({
			publishedAt: '2026-12-22T13:02:14.747Z',
			title: 'Sommerfest',
		});

		expect(line).toMatchObject({ subtitle: '22.12.2026', title: 'Sommerfest' });
	});

	it('show since when a download is valid', () => {
		const line = download.preview.prepare({ title: 'Satzung', validFrom: '2026-01-01' });

		expect(line).toStrictEqual({ subtitle: '01.01.2026', title: 'Satzung' });
	});

	it('show the area of a role', () => {
		expect(role.preview.prepare({ area: 'board', title: 'Kasse' })).toStrictEqual({
			subtitle: 'Vorstand',
			title: 'Kasse',
		});
		expect(role.preview.prepare({ area: 'other', title: 'Halle' })).toMatchObject({
			subtitle: 'Weitere Aufgabe',
		});
	});
});
