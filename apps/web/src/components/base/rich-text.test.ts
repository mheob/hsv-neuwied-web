import { describe, expect, it } from 'vite-plus/test';

import type { RichTextContent } from '#/components/types.ts';
import { renderAstro } from '#/test/render-astro.ts';
import { block, photo, type TextBlock } from '#/test/rich-text.ts';

import RichText from './rich-text.astro';

type LinkMark = NonNullable<TextBlock['markDefs']>[number];

// `href` is how links stored their address before the page could be picked.
function marked(text: string, fields: Partial<LinkMark> & { href?: string }): TextBlock {
	return block(text, {
		children: [{ _key: 'a', _type: 'span', marks: ['l'], text }],
		markDefs: [{ _key: 'l', _type: 'link', page: null, ...fields }],
	});
}

function linked(text: string, href: string): TextBlock {
	return marked(text, { href });
}

async function renderText(...blocks: RichTextContent): Promise<string> {
	return renderAstro(RichText, { content: { de: blocks, en: null }, locale: 'de' });
}

describe('a rich text', () => {
	it('renders headings, paragraphs and lists', async () => {
		const html = await renderText(
			block('Anbieter', { style: 'h2' }),
			block('Unterpunkt', { style: 'h3' }),
			block('Ein Absatz'),
			block('Punkt', { level: 1, listItem: 'bullet' }),
			block('Schritt', { level: 1, listItem: 'number' }),
		);

		expect(html).toMatch(/<h2 class="[^"]+">Anbieter<\/h2>/u);
		expect(html).toMatch(/<h3 class="[^"]+">Unterpunkt<\/h3>/u);
		expect(html).toContain('<p class="whitespace-pre-line">Ein Absatz</p>');
		expect(html).toMatch(/<ul class="[^"]*list-disc[^"]*"><li>Punkt<\/li><\/ul>/u);
		expect(html).toMatch(/<ol class="[^"]*list-decimal[^"]*"><li>Schritt<\/li><\/ol>/u);
	});

	it('marks only links that leave the site', async () => {
		const html = await renderText(
			linked('Mehr dazu', 'https://example.org'),
			linked('Mail', 'mailto:a@example.org'),
		);

		expect(html).toMatch(/href="https:\/\/example\.org"[^>]*>Mehr dazu<span[^>]*> ↗<\/span><\/a>/u);
		expect(html).toMatch(/href="mailto:a@example\.org"[^>]*>Mail<\/a>/u);
	});

	it('opens links in a tab of their own when asked to, but never a mail', async () => {
		const html = await renderAstro(RichText, {
			content: {
				de: [linked('Datenschutz', '/datenschutz'), linked('Mail', 'mailto:a@example.org')],
				en: null,
			},
			locale: 'de',
			opensNewTab: true,
		});

		expect(html).toMatch(/href="\/datenschutz"[^>]*target="_blank"/u);
		expect(html).toContain('(öffnet einen neuen Tab)');
		expect(html.match(/target="_blank"/gu)).toHaveLength(1);
	});

	it('leads to the picked page, and to the section if one is named', async () => {
		const html = await renderText(
			marked('Turnen', {
				kind: 'internal',
				page: { id: 'group-turnen', slug: 'turnen', type: 'group' },
			}),
			marked('Probetraining', {
				anchor: 'probetraining',
				kind: 'internal',
				page: { id: 'membershipPage', slug: null, type: 'membershipPage' },
			}),
			marked('Verband', { kind: 'external', url: 'https://example.org' }),
		);

		expect(html).toMatch(/href="\/angebote\/turnen"[^>]*>Turnen<\/a>/u);
		expect(html).toMatch(/href="\/mitglied-werden#probetraining"/u);
		expect(html).toMatch(/href="https:\/\/example\.org"/u);
	});

	it('keeps only the text of a link to a page that is not published', async () => {
		const html = await renderText(marked('Bald', { kind: 'internal', page: null }));

		expect(html).toContain('Bald');
		expect(html).not.toContain('<a');
	});

	it('keeps other marks', async () => {
		const html = await renderText(
			block('Wichtig', { children: [{ _key: 'a', _type: 'span', marks: ['strong'], text: 'Ja' }] }),
		);

		expect(html).toContain('<strong>Ja</strong>');
	});

	it('shows photos with their credit', async () => {
		const html = await renderText({ ...photo, _key: 'p', _type: 'photo' });

		expect(html).toContain('alt="Der Platz"');
		expect(html).toContain('© Erika Muster</figcaption>');
	});

	it('renders nothing for an empty field', async () => {
		await expect(renderAstro(RichText, { content: null, locale: 'de' })).resolves.toBe('');
	});
});
