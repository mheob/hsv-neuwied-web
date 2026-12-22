import { describe, expect, it } from 'vite-plus/test';

import { isExternalLink, validateAnchor, validateLinkPage, validateLinkUrl } from './site-link.ts';

const page = { _ref: 'membershipPage', _type: 'reference' };

describe('link', () => {
	it('to a page of the site needs the page', () => {
		expect(validateLinkPage(undefined, { parent: { kind: 'internal' } })).toBe(
			'Bitte eine Seite auswählen.',
		);
		expect(validateLinkPage(page, { parent: { kind: 'internal' } })).toBe(true);
		expect(validateLinkUrl(undefined, { parent: { kind: 'internal' } })).toBe(true);
	});

	it('to another site needs the address', () => {
		expect(validateLinkUrl(undefined, { parent: { kind: 'external' } })).toBe(
			'Bitte eine Adresse eintragen.',
		);
		expect(validateLinkUrl('https://www.fussball.de', { parent: { kind: 'external' } })).toBe(true);
		expect(validateLinkPage(undefined, { parent: { kind: 'external' } })).toBe(true);
	});

	it('counts as a link to the own site until the editor chooses', () => {
		expect(validateLinkPage(undefined, { parent: undefined })).toBe('Bitte eine Seite auswählen.');
	});

	it('leads to another site only when the editor chose so', () => {
		expect(isExternalLink({ kind: 'external' })).toBe(true);
		expect(isExternalLink({ kind: 'internal' })).toBe(false);
		expect(isExternalLink(undefined)).toBe(false);
	});

	it.each([undefined, 'probetraining', 'haeufige-fragen-2'])('accepts the section %s', (anchor) => {
		expect(validateAnchor(anchor)).toBe(true);
	});

	it.each(['#probetraining', 'Probetraining', 'häufige fragen', ''])(
		'rejects the section „%s“',
		(anchor) => {
			expect(validateAnchor(anchor)).toContain('Nur Kleinbuchstaben');
		},
	);
});
