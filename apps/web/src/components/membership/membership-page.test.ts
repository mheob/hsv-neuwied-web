import { describe, expect, it } from 'vite-plus/test';

import type { MembershipContent } from '#/components/types.ts';
import { renderAstro } from '#/test/render-astro.ts';

import MembershipPage from './membership-page.astro';

function text(de: string): { _type: 'localeString'; de: string } {
	return { _type: 'localeString', de };
}

function step(de: string): NonNullable<MembershipContent['steps']>[number] {
	return { ...text(de), _key: de };
}

function richText(value: string): NonNullable<MembershipContent['trial']> {
	const span = { _key: 'span', _type: 'span' as const, text: value };
	return { de: [{ _key: value, _type: 'block', children: [span], markDefs: null }], en: null };
}

const emptyPage: MembershipContent = {
	calculator: null,
	downloads: null,
	fees: null,
	feesNote: null,
	handIn: null,
	handInButton: null,
	hero: null,
	labels: {
		fees: text('Beiträge'),
		forms: text('Anträge auf Papier'),
		handIn: text('Abgabe'),
		questions: text('Häufige Fragen'),
		rules: text('Satzung und Ordnungen'),
		trial: text('Probetraining'),
	},
	online: null,
	questions: null,
	rules: null,
	search: null,
	steps: null,
	teaser: null,
	title: null,
	trial: null,
};

type Fee = NonNullable<MembershipContent['fees']>[number];

function fee(kind: Fee['kind'], price: number, interval: Fee['interval'] = 'year'): Fee {
	return { _key: kind ?? 'other', interval, kind, label: text(`Beitrag ${kind}`), price };
}

const allFees = [
	fee('activeAdult', 108),
	fee('activeYouth', 120),
	fee('passive', 54),
	fee('familyActive', 102),
	fee('familyPassive', 42),
	fee('familyChild', 0),
	fee('familyMaximum', 408),
	fee('footballAdmission', 20, 'once'),
];

async function render(page: Partial<MembershipContent>): Promise<string> {
	return renderAstro(MembershipPage, { locale: 'de', page: { ...emptyPage, ...page } });
}

describe('the membership page', () => {
	it('shows no heading for an empty part', async () => {
		const html = await render({});

		expect(html).not.toContain('<h2');
		expect(html).not.toContain('<ol');
		expect(html).not.toContain('<table');
	});

	it('numbers the steps', async () => {
		const html = await render({ steps: [step('Antrag drucken'), step('Antrag abgeben')] });

		expect(html).toContain('>1</span><span class="text-heading font-medium">Antrag drucken<');
		expect(html).toContain('>2</span><span class="text-heading font-medium">Antrag abgeben<');
	});

	it('leads to the online application only while that page is published', async () => {
		const button = {
			_key: null,
			anchor: null,
			kind: 'internal' as const,
			label: text('Zum Online-Antrag'),
			page: { id: 'applicationPage', slug: null, type: 'applicationPage' as const },
			url: null,
		};
		const online = { button, text: null, title: text('Online ausfüllen') };
		const downloads = [{ description: null, id: 'd', title: text('Antrag'), url: '/antrag.pdf' }];

		const published = await render({ downloads, online });
		const unpublished = await render({
			downloads,
			online: { ...online, button: { ...button, page: null } },
		});

		expect(published).toContain('href="/mitglied-werden/antrag"');
		expect(published).toContain('Online ausfüllen');
		expect(published).toContain('id="antrag-auf-papier"');
		expect(unpublished).not.toContain('Online ausfüllen');
		expect(unpublished).toContain('id="antrag"');
	});

	it('gives every part a name a link can jump to', async () => {
		const html = await render({
			downloads: [
				{ description: null, id: 'd', title: text('Antrag Fußball'), url: '/antrag.pdf' },
			],
			fees: [fee('footballAdmission', 20, 'once')],
			feesNote: { _type: 'localeText', de: 'Ab 2027.' },
			handIn: richText('Per Post.'),
			questions: [{ _key: 'q', answer: richText('Ja.'), question: text('Geht das?') }],
			rules: [{ description: null, id: 'r', title: text('Satzung'), url: '/satzung.pdf' }],
			trial: richText('Komm vorbei.'),
		});

		for (const id of ['probetraining', 'abgabe', 'antrag', 'beitraege', 'ordnungen', 'fragen']) {
			expect(html).toContain(`id="${id}"`);
		}

		expect(html).toContain('href="/antrag.pdf"');
		expect(html).toContain('href="/satzung.pdf"');
		expect(html).toContain('20,00\u00A0€ einmalig');
		expect(html).toContain('Ab 2027.');
		expect(html).toContain('Komm vorbei.');
		expect(html).toContain('Geht das?');
	});

	it('writes the amounts of the list', async () => {
		const html = await render({ fees: allFees });

		expect(html).toContain('108,00\u00A0€ im Jahr');
		expect(html).toContain('20,00\u00A0€ einmalig');
		expect(html).toContain('>frei<');
	});

	it('shows the calculator once it has a heading and every amount', async () => {
		const calculator = { note: null, text: null, title: text('Was kostet es?') };

		const complete = await render({ calculator, fees: allFees });
		const incomplete = await render({ calculator, fees: allFees.slice(1) });
		const unnamed = await render({ fees: allFees });

		expect(complete).toContain('id="beitragsrechner"');
		expect(complete).toMatch(/<button[^>]+aria-controls="beitragsrechner"/u);
		expect(incomplete).not.toContain('beitragsrechner');
		expect(unnamed).not.toContain('beitragsrechner');
	});
});
