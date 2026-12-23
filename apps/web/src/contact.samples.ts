import type { ContactPage } from './contact.ts';

/** A sample for the tests of the contact forms. */
export const contactPage: ContactPage = {
	addressesTitle: null,
	body: null,
	club: null,
	form: {
		button: { _type: 'localeString', de: 'Nachricht senden' },
		privacyNote: null,
		success: { _type: 'localeText', de: 'Danke!' },
		title: { _type: 'localeString', de: 'Schreib uns' },
	},
	hero: null,
	questions: null,
	search: null,
	teaser: null,
	title: { _type: 'localeString', de: 'Kontakt' },
	topics: [
		{
			_key: 'a',
			asksBirthYear: null,
			email: 'info@hsv-neuwied.de',
			label: { _type: 'localeString', de: 'Allgemeine Frage' },
		},
		{ _key: 'b', asksBirthYear: true, email: null, label: null },
	],
};
