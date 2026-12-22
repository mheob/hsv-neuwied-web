import { UsersIcon } from '@sanity/icons/Users';
import type { FieldDefinition } from 'sanity';
import { defineField, defineType } from 'sanity';

import {
	defineTitleField,
	heroField,
	questionsField,
	reviewField,
	teaserField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { requireGerman } from '../lib/validation.ts';

/**
 * Defines a short text that every profile shows. It starts with a proposal, so the page can go online
 * without filling in all of them.
 *
 * @param name - The name of the field.
 * @param title - The label for the editor.
 * @param proposal - The German text of a new document.
 * @returns The field.
 */
function defineLabel(name: string, title: string, proposal: string): FieldDefinition {
	return defineField({
		initialValue: { de: proposal },
		name,
		title,
		type: 'localeString',
		validation: (rule) => rule.custom(requireGerman(`„${title}“ ist erforderlich.`)),
	});
}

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
				defineLabel('profileLink', 'Hinweis auf den Karten der Übersicht', 'Zum Steckbrief'),
				defineLabel('allOffers', 'Link zurück zur Übersicht', 'Alle Angebote'),
				defineLabel('season', 'Wort vor der Saison', 'Saison'),
				defineLabel('contactButton', 'Button zum Kontakt', 'Kontakt aufnehmen'),
				defineLabel('facts', 'Überschrift der Eckdaten', 'Auf einen Blick'),
				defineLabel('birthYears', 'Eckdaten: Jahrgänge', 'Jahrgänge'),
				defineLabel('age', 'Eckdaten: Alter', 'Alter'),
				defineLabel('training', 'Eckdaten: Training', 'Training'),
				defineLabel('venue', 'Eckdaten: Ort', 'Ort'),
				defineLabel('map', 'Link zur Karte', 'In der Karte öffnen'),
				defineLabel('fixtures', 'Eckdaten: Spielbetrieb', 'Spielbetrieb'),
				defineLabel('fixturesLink', 'Link zum Spielplan', 'Spielplan auf fussball.de'),
				defineLabel('partnerClubs', 'Eckdaten: Spielgemeinschaft', 'Spielgemeinschaft mit'),
				defineLabel('contacts', 'Überschrift der Ansprechpersonen', 'Deine Ansprechpersonen'),
				defineLabel('questions', 'Überschrift der Fragen auf der Übersicht', 'Häufige Fragen'),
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
