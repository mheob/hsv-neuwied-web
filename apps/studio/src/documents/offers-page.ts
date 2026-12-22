import { UsersIcon } from '@sanity/icons/Users';
import { defineField, defineType } from 'sanity';

import {
	defineLabelField,
	defineTitleField,
	heroField,
	questionsField,
	reviewField,
	teaserField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';

/** The overview of all offers and the texts that the profiles of the teams and groups share. */
export const offersPage = defineType({
	fields: [
		{ ...defineTitleField('Titel'), group: 'overview' },
		{ ...teaserField, group: 'overview' },
		{ ...heroField, group: 'overview' },
		defineField({
			description: 'Steht unter dem Einstieg. Darf leer bleiben.',
			group: 'overview',
			name: 'body',
			title: 'Text',
			type: 'localeRichText',
		}),
		{ ...questionsField, group: 'overview' },
		defineField({
			description:
				'Steht im Einstieg jedes Steckbriefs neben dem Button zum Kontakt, z. B. „Mitglied werden“. Darf leer bleiben.',
			group: 'profiles',
			name: 'profileButton',
			title: 'Zweiter Button der Steckbriefe',
			type: 'siteLink',
		}),
		defineField({
			description: 'Diese Texte sind in allen Steckbriefen und auf der Übersicht gleich.',
			fields: [
				defineLabelField('profileLink', 'Hinweis auf den Karten der Übersicht', 'Zum Steckbrief'),
				defineLabelField('allOffers', 'Link zurück zur Übersicht', 'Alle Angebote'),
				defineLabelField('season', 'Wort vor der Saison', 'Saison'),
				defineLabelField('contactButton', 'Button zum Kontakt', 'Kontakt aufnehmen'),
				defineLabelField('facts', 'Überschrift der Eckdaten', 'Auf einen Blick'),
				defineLabelField('birthYears', 'Eckdaten: Jahrgänge', 'Jahrgänge'),
				defineLabelField('age', 'Eckdaten: Alter', 'Alter'),
				defineLabelField('training', 'Eckdaten: Training', 'Training'),
				defineLabelField('venue', 'Eckdaten: Ort', 'Ort'),
				defineLabelField('map', 'Link zur Karte', 'In der Karte öffnen'),
				defineLabelField('fixtures', 'Eckdaten: Spielbetrieb', 'Spielbetrieb'),
				defineLabelField('fixturesLink', 'Link zum Spielplan', 'Spielplan auf fussball.de'),
				defineLabelField('partnerClubs', 'Eckdaten: Spielgemeinschaft', 'Spielgemeinschaft mit'),
				defineLabelField('contacts', 'Überschrift der Ansprechpersonen', 'Deine Ansprechpersonen'),
				defineLabelField('questions', 'Überschrift der Fragen auf der Übersicht', 'Häufige Fragen'),
			],
			group: 'profiles',
			name: 'labels',
			title: 'Beschriftungen',
			type: 'object',
			validation: (rule) => rule.required().error('Die Beschriftungen sind erforderlich.'),
		}),
		reviewField,
	],
	groups: [
		{ default: true, name: 'overview', title: 'Übersicht' },
		{ name: 'profiles', title: 'Steckbriefe' },
	],
	icon: UsersIcon,
	name: 'offersPage',
	preview: { select: { media: 'hero.photo', title: 'title.de' } },
	title: 'Angebote',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
