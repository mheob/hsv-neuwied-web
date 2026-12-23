import { describe, expect, it } from 'vite-plus/test';

import { getAttribute } from '#/test/get-attribute.ts';
import { renderAstro } from '#/test/render-astro.ts';
import { photo } from '#/test/rich-text.ts';

import ContactCards from './contact-cards.astro';
import PersonCard from './person-card.astro';

const logo = '<img alt="" src="/logo.svg">';

describe('persons', () => {
	it.each([
		['Anna Maria Muster', 'AM'],
		['Anna', 'A'],
	])('shows the initials of %s without a photo', async (name, initials) => {
		const html = await renderAstro(PersonCard, { name, role: 'Trainerin' });

		expect(html).toContain(`<span aria-hidden="true">${initials}</span>`);
		expect(html).not.toContain('mailto:');
	});

	it('shows the photo of a person instead of the initials', async () => {
		const props = { name: 'Anna Muster', role: 'Trainerin' };

		await expect(renderAstro(PersonCard, props, { photo: logo })).resolves.not.toContain('>AM<');
		await expect(renderAstro(PersonCard, props, { photo: ' ' })).resolves.toContain('>AM<');
	});

	it('links the mail address of a person', async () => {
		const html = await renderAstro(PersonCard, {
			email: 'a@example.org',
			name: 'Anna',
			role: 'Trainerin',
		});

		expect(getAttribute(html, 'a', 'href')).toBe('mailto:a@example.org');
	});

	it('uses the address of the group for persons without one', async () => {
		const role = { _type: 'localeString', de: 'Trainerin' };
		const html = await renderAstro(ContactCards, {
			contacts: [
				{ _key: 'a', function: role, person: { email: null, name: 'Anna Muster', photo: null } },
				{ _key: 'b', function: role, person: { email: 'b@example.org', name: 'Bea', photo } },
				{ _key: 'c', function: role, person: null },
			],
			fallbackEmail: 'gruppe@example.org',
			locale: 'de',
		});

		expect(html.match(/mailto:[^"]+/gu)).toStrictEqual([
			'mailto:gruppe@example.org',
			'mailto:b@example.org',
		]);
		expect(html).toContain('>AM</span>');
		expect(html.match(/<img/gu)).toHaveLength(1);
	});
});
