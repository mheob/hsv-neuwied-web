import type { LocaleString } from '#/sanity/types.generated.ts';

import type { Department, Group, OffersPage } from './offers.ts';

function text(de: string): LocaleString {
	return { _type: 'localeString', de };
}

/** Samples for the tests of the offers. */
export const offersPage: OffersPage = {
	body: null,
	hero: {
		buttons: null,
		eyebrow: null,
		lead: { _type: 'localeText', de: 'Für jedes Alter.' },
		photo: null,
		title: { _type: 'localeText', de: 'Unsere Angebote' },
	},
	labels: {
		age: text('Alter'),
		allOffers: text('Alle Angebote'),
		birthYears: text('Jahrgänge'),
		contactButton: text('Kontakt aufnehmen'),
		contacts: text('Ansprechpersonen'),
		facts: text('Auf einen Blick'),
		fixtures: text('Spielbetrieb'),
		fixturesLink: text('Spielplan'),
		map: text('Karte'),
		partnerClubs: text('Spielgemeinschaft'),
		profileLink: text('Zum Steckbrief'),
		questions: text('Häufige Fragen'),
		season: text('Saison'),
		training: text('Training'),
		venue: text('Ort'),
		venueGroups: text('Hier trainieren'),
		venues: text('Sportstätten'),
	},
	profileButton: null,
	questions: null,
	search: null,
	teaser: null,
	title: text('Angebote'),
};

export const youthTeam: Group = {
	ageClass: 'E',
	contacts: [
		{
			_key: 'a',
			function: text('Trainerin'),
			person: { email: null, name: 'Vorname Nachname', photo: null },
		},
	],
	description: null,
	email: 'e-jugend@hsv-neuwied.de',
	fixturesUrl: 'https://www.fussball.de/e-jugend',
	id: 'e',
	kind: 'youthTeam',
	maxAge: null,
	minAge: null,
	partnerClubs: null,
	photo: null,
	search: null,
	slug: 'e-jugend',
	teaser: { _type: 'localeText', de: 'Komm vorbei.' },
	title: text('E-Jugend'),
	trainingNote: null,
	trainingTimes: [
		{
			_key: 'a',
			endTime: '18:30',
			note: null,
			startTime: '17:00',
			venue: {
				city: 'Neuwied',
				directions: null,
				id: 'platz',
				mapUrl: 'https://example.org/karte',
				photo: null,
				postalCode: '56564',
				street: 'Musterstraße 1',
				title: 'Sportplatz',
			},
			weekday: 'tuesday',
		},
	],
};

export const course: Group = {
	...youthTeam,
	ageClass: null,
	id: 'k',
	kind: 'course',
	maxAge: 6,
	minAge: 3,
	slug: 'turnkloetzchen',
	title: text('Turnklötzchen'),
};

export const department: Department = {
	contacts: null,
	groups: [youthTeam, course],
	id: 'd',
	photo: null,
	slug: 'jugend',
	teaser: { _type: 'localeText', de: 'Fußball für alle.' },
	title: text('Jugend'),
};
