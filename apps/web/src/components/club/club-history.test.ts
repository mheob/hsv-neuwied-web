import { describe, expect, it } from 'vite-plus/test';

import type { ClubPageContent } from '#/components/types.ts';
import { renderAstro } from '#/test/render-astro.ts';
import { photo } from '#/test/rich-text.ts';

import ClubHistory from './club-history.astro';

type History = NonNullable<ClubPageContent['history']>;
type Station = NonNullable<History['stations']>[number];

function createStation(year: number, station: Partial<Station> = {}): Station {
	return {
		_key: String(year),
		photo: null,
		text: { _type: 'localeText', de: `Das war ${year}.` },
		title: { _type: 'localeString', de: `Station ${year}` },
		year,
		...station,
	};
}

async function render(stations: Station[] | null): Promise<string> {
	return renderAstro(ClubHistory, {
		content: { stations, title: { _type: 'localeString', de: 'Unsere Geschichte' } },
		locale: 'de',
	});
}

describe('the history of the club', () => {
	it('lists the stations by year and names the time they cover', async () => {
		const html = await render([createStation(2020), createStation(2007), createStation(2014)]);

		expect(html.match(/Station \d+/gu)).toStrictEqual([
			'Station 2007',
			'Station 2014',
			'Station 2020',
		]);
		expect(html).toContain('2007–2020');
		expect(html).toMatch(/<ol [^>]*>/u);
	});

	it('shows a photo with its credit', async () => {
		const html = await render([createStation(2014, { photo })]);

		expect(html.match(/<figure/gu)).toHaveLength(1);
		expect(html).toContain('© Erika Muster');
	});

	it('is left out without stations', async () => {
		await expect(render([])).resolves.toBe('');
		await expect(render(null)).resolves.toBe('');
		await expect(renderAstro(ClubHistory, { content: null, locale: 'de' })).resolves.toBe('');
	});
});
