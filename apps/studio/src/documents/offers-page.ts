import { UsersIcon } from '@sanity/icons/Users';
import { defineField, defineType } from 'sanity';

import {
	defineLabel,
	defineLabelsField,
	defineTitleField,
	heroField,
	questionsField,
	reviewField,
	teaserField,
	searchField,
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
		{ ...searchField, group: 'overview' },
		defineField({
			description:
				'Steht im Einstieg jedes Steckbriefs neben dem Button zum Kontakt, z. B. „Mitglied werden“. Darf leer bleiben.',
			group: 'profiles',
			name: 'profileButton',
			title: 'Zweiter Button der Steckbriefe',
			type: 'siteLink',
		}),
		defineLabelsField({
			description: 'Diese Texte sind in allen Steckbriefen und auf der Übersicht gleich.',
			fields: [
				defineLabel('profileLink', 'Hinweis auf den Karten der Übersicht', 'Zum Steckbrief'),
				defineLabel('allOffers', 'Link zurück zur Übersicht', 'Alle Angebote'),
				defineLabel('season', 'Wort vor der Saison', 'Saison'),
				defineLabel('contactButton', 'Button zum Kontakt', 'Kontakt aufnehmen'),
				defineLabel('facts', 'Überschrift der Eckdaten', 'Auf einen Blick'),
				defineLabel('birthYears', 'Eckdaten: Jahrgänge', 'Jahrgänge'),
				defineLabel('age', 'Eckdaten: Alter', 'Alter'),
				defineLabel('training', 'Eckdaten: Training', 'Training'),
				defineLabel('venue', 'Eckdaten: Ort', 'Ort'),
				defineLabel(
					'venues',
					'Überschrift der Sportstätten auf dem Trainingsplan',
					'Unsere Sportstätten',
				),
				defineLabel('venueGroups', 'Sportstätten: Wort über den Gruppen', 'Hier trainieren'),
				defineLabel('map', 'Link zur Karte', 'In der Karte öffnen'),
				defineLabel('fixtures', 'Eckdaten: Spielbetrieb', 'Spielbetrieb'),
				defineLabel('fixturesLink', 'Link zum Spielplan', 'Spielplan auf fussball.de'),
				defineLabel('partnerClubs', 'Eckdaten: Spielgemeinschaft', 'Spielgemeinschaft mit'),
				defineLabel('contacts', 'Überschrift der Ansprechpersonen', 'Deine Ansprechpersonen'),
				defineLabel('questions', 'Überschrift der Fragen auf der Übersicht', 'Häufige Fragen'),
			],
			group: 'profiles',
			title: 'Beschriftungen',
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
