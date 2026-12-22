import { describe, expect, it } from 'vite-plus/test';

import { contactPage } from './contact.samples.ts';
import { getContactFormGroup, getContactFormTexts, getRecipients, getTopics } from './contact.ts';
import { course, youthTeam } from './offers.samples.ts';

describe(getTopics, () => {
	it('leaves out an incomplete topic', () => {
		expect(getTopics(contactPage, 'de')).toStrictEqual([
			{
				asksBirthYear: false,
				email: 'info@hsv-neuwied.de',
				id: 'topic-a',
				label: 'Allgemeine Frage',
			},
		]);
	});
});

describe(getRecipients, () => {
	const groups = [
		{
			email: 'e-jugend@hsv-neuwied.de',
			id: 'e',
			slug: 'e-jugend',
			title: { _type: 'localeString', de: 'E-Jugend' } as const,
		},
	];

	it('knows the address of every topic and group', () => {
		expect(getRecipients(contactPage, groups)).toStrictEqual({
			'group-e': {
				email: 'e-jugend@hsv-neuwied.de',
				label: 'E-Jugend',
				path: '/angebote/e-jugend',
			},
			'topic-a': { email: 'info@hsv-neuwied.de', label: 'Allgemeine Frage', path: '/kontakt' },
		});
	});

	it('is empty as long as the contact page is not published', () => {
		expect(getRecipients(null, groups)).toStrictEqual({});
	});
});

describe(getContactFormGroup, () => {
	it('asks for the birth year in groups for children', () => {
		expect(getContactFormGroup(youthTeam)).toStrictEqual({ asksBirthYear: true, id: 'group-e' });
		expect(getContactFormGroup(course)?.asksBirthYear).toBe(true);
	});

	it('does not ask for it in groups for adults or everybody', () => {
		expect(getContactFormGroup({ ...course, maxAge: null })?.asksBirthYear).toBe(false);
		expect(getContactFormGroup({ ...course, maxAge: 18 })?.asksBirthYear).toBe(false);
	});

	it('needs an address', () => {
		expect(getContactFormGroup({ ...course, email: null })).toBeUndefined();
	});
});

describe(getContactFormTexts, () => {
	it('names the missing text', () => {
		expect(getContactFormTexts(contactPage, 'de').success).toBe('Danke!');
		expect(() => getContactFormTexts({ ...contactPage, form: null }, 'de')).toThrow('Formular');
	});
});
