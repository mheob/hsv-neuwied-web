import { describe, expect, it } from 'vite-plus/test';

import type { ClubMember, ClubPageContent, ClubRessort } from '#/components/types.ts';
import { renderAstro } from '#/test/render-astro.ts';

import ClubPage from './club-page.astro';

function text(de: string): { _type: 'localeString'; de: string } {
	return { _type: 'localeString', de };
}

const page: ClubPageContent = {
	body: null,
	downloads: null,
	hero: {
		buttons: null,
		eyebrow: null,
		lead: null,
		photo: null,
		title: { _type: 'localeText', de: 'Unser Verein' },
	},
	history: null,
	labels: {
		board: text('Vorstand'),
		executive: text('Geschäftsführender Vorstand'),
		contacts: text('Ansprechpersonen'),
		downloads: text('Downloads'),
		questions: text('Häufige Fragen'),
		vacant: text('Zurzeit nicht besetzt'),
	},
	questions: null,
	search: null,
	teaser: null,
	title: text('Verein'),
};

function ressort(
	id: string,
	title: string,
	area: ClubRessort['area'],
	email: string | null,
): ClubRessort {
	return { area, description: null, email, id, title: text(title) };
}

const chair = ressort('chair', 'Vorsitz', 'executive', 'vorsitz@hsv-neuwied.de');
const events = ressort('events', 'Vereinsleben', 'board', null);
const youth = ressort('youth', 'Jugendleitung', 'other', null);

const lead = { sortOrder: 1, title: text('Leitung') };
const member = { sortOrder: 3, title: text('Mitarbeit') };

function person(name: string, ...assignments: [string, typeof lead | null, string?][]): ClubMember {
	return {
		assignments: assignments.map(([ressortId, activity, note]) => ({
			activity,
			key: ressortId,
			note: note === undefined ? null : text(note),
			ressortId,
		})),
		email: `${name.toLowerCase()}@hsv-neuwied.de`,
		id: name,
		name,
		photo: null,
	};
}

const erika = person('Erika', ['chair', lead]);

async function render(
	content: ClubPageContent,
	ressorts: ClubRessort[],
	members: ClubMember[] = [],
): Promise<string> {
	return renderAstro(ClubPage, { locale: 'de', members, page: content, ressorts });
}

describe('the page about the club', () => {
	it('separates the executive board, the board and the other contact persons', async () => {
		const html = await render(page, [youth, events, chair], [erika]);
		const order = ['id="geschaeftsfuehrender-vorstand"', 'id="vorstand"', 'id="ansprechpersonen"'];
		const positions = order.map((id) => html.indexOf(id));

		expect(positions.every((position) => position >= 0)).toBe(true);
		expect(positions).toStrictEqual(positions.toSorted((a, b) => a - b));
	});

	it('names ressort, activity and note of a person', async () => {
		const html = await render(page, [chair], [person('Erika', ['chair', lead, 'seit 2014'])]);

		expect(html).toContain('Vorsitz · Leitung');
		expect(html).toContain('seit 2014');
	});

	it('puts the leading person of a ressort first', async () => {
		const html = await render(
			page,
			[chair],
			[person('Anton', ['chair', member]), person('Berta', ['chair', lead])],
		);

		expect(html.indexOf('Berta')).toBeLessThan(html.indexOf('Anton'));
	});

	it('shows a card for every ressort of a person', async () => {
		const html = await render(
			page,
			[events, youth],
			[person('Erika', ['events', null], ['youth', member])],
		);

		expect(html).toContain('>Vereinsleben<');
		expect(html).toContain('Jugendleitung · Mitarbeit');
	});

	it('shows the address of the ressort instead of the one of the person', async () => {
		const html = await render(page, [chair], [erika]);

		expect(html).toContain('href="mailto:vorsitz@hsv-neuwied.de"');
		expect(html).not.toContain('erika@hsv-neuwied.de');
	});

	it('names a ressort nobody holds', async () => {
		await expect(render(page, [youth])).resolves.toContain('Zurzeit nicht besetzt');
	});

	it('leaves out sections without content', async () => {
		const html = await render(page, []);

		expect(html).not.toContain('id="vorstand"');
		expect(html).not.toContain('id="downloads"');
		expect(html).not.toContain('id="ueber-uns"');
	});

	it('lists the downloads below their heading', async () => {
		const html = await render(
			{
				...page,
				downloads: [
					{ description: null, id: 'a', title: text('Satzung'), url: 'https://example.org/a.pdf' },
				],
			},
			[],
		);

		expect(html).toContain('id="downloads"');
		expect(html).toContain('href="https://example.org/a.pdf"');
	});

	it('names the missing heading', async () => {
		await expect(render({ ...page, labels: null }, [])).rejects.toThrow('Überschriften');
	});
});
