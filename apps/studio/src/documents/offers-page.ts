import { UsersIcon } from '@sanity/icons/Users';
import { defineField, defineType } from 'sanity';

import {
	defineLabelsField,
	defineOpeningFields,
	questionsField,
	reviewField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';

/** The overview of all offers and the texts that the profiles of the teams and groups share. */
export const offersPage = defineType({
	fields: [
		...defineOpeningFields('overview', {
			description: 'Steht unter dem Einstieg. Darf leer bleiben.',
			title: 'Text',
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
		defineLabelsField(
			'profiles',
			[
				['profileLink', 'Hinweis auf den Karten der Übersicht', 'Zum Steckbrief'],
				['allOffers', 'Link zurück zur Übersicht', 'Alle Angebote'],
				['season', 'Wort vor der Saison', 'Saison'],
				['contactButton', 'Button zum Kontakt', 'Kontakt aufnehmen'],
				['facts', 'Überschrift der Eckdaten', 'Auf einen Blick'],
				['birthYears', 'Eckdaten: Jahrgänge', 'Jahrgänge'],
				['age', 'Eckdaten: Alter', 'Alter'],
				['training', 'Eckdaten: Training', 'Training'],
				['venue', 'Eckdaten: Ort', 'Ort'],
				['map', 'Link zur Karte', 'In der Karte öffnen'],
				['fixtures', 'Eckdaten: Spielbetrieb', 'Spielbetrieb'],
				['fixturesLink', 'Link zum Spielplan', 'Spielplan auf fussball.de'],
				['partnerClubs', 'Eckdaten: Spielgemeinschaft', 'Spielgemeinschaft mit'],
				['contacts', 'Überschrift der Ansprechpersonen', 'Deine Ansprechpersonen'],
				['questions', 'Überschrift der Fragen auf der Übersicht', 'Häufige Fragen'],
			],
			'Diese Texte sind in allen Steckbriefen und auf der Übersicht gleich.',
		),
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
