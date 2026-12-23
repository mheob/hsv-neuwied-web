import { describe, expect, it } from 'vite-plus/test';

import { contactPage } from '#/contact.samples.ts';
import type { FrameQueryResult } from '#/sanity/types.generated.ts';

import { getClubFacts } from './club.ts';

const footer: FrameQueryResult['footer'] = {
	claim: null,
	columns: [
		{
			_key: 'social',
			links: [
				{
					_key: 'instagram',
					anchor: null,
					kind: 'external',
					label: null,
					page: null,
					url: 'https://www.instagram.com/verein',
				},
			],
			title: null,
		},
	],
	copyright: { _type: 'localeString', de: '© Sportverein e. V.' },
};

describe('the facts about the club', () => {
	it('take the name and the channels from the footer and the rest from the contact page', () => {
		const club = {
			city: 'Neuwied',
			email: null,
			foundingYear: 2014,
			postOfficeBox: null,
			postalCode: null,
		};

		expect(getClubFacts(footer, { ...contactPage, club }, 'de')).toMatchObject({
			city: 'Neuwied',
			foundingYear: 2014,
			name: 'Sportverein e. V.',
			profiles: ['https://www.instagram.com/verein'],
			shortName: 'HSV Neuwied',
		});
	});

	it('fall back to the short name without footer and contact page', () => {
		expect(getClubFacts(null, null, 'de')).toEqual({
			name: 'HSV Neuwied',
			profiles: [],
			shortName: 'HSV Neuwied',
		});
	});
});
