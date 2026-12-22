import { AddUserIcon } from '@sanity/icons/AddUser';
import { defineArrayMember, defineField, defineType } from 'sanity';

import {
	defineLabel,
	defineTitleField,
	downloadsField,
	heroField,
	questionsField,
	reviewField,
	stepsField,
	teaserField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { requireGerman } from '../lib/validation.ts';

const fee = defineArrayMember({
	fields: [
		defineField({
			name: 'label',
			title: 'Für wen oder was',
			type: 'localeString',
			validation: (rule) => rule.custom(requireGerman('Die Bezeichnung ist erforderlich.')),
		}),
		defineField({
			description: 'So, wie es auf der Website stehen soll, mit Einheit und Zeitraum.',
			name: 'amount',
			title: 'Betrag',
			type: 'localeString',
			validation: (rule) => rule.custom(requireGerman('Der Betrag ist erforderlich.')),
		}),
	],
	name: 'fee',
	preview: { select: { subtitle: 'amount.de', title: 'label.de' } },
	title: 'Beitrag',
	type: 'object',
});

/** The way into the club: steps, trial training, fees, forms and questions. */
export const membershipPage = defineType({
	fields: [
		{ ...defineTitleField('Titel'), group: 'hero' },
		{ ...teaserField, group: 'hero' },
		{ ...heroField, group: 'hero' },
		{ ...stepsField, group: 'hero' },
		defineField({
			description: 'Ein Link mit dem Abschnitt „probetraining“ springt hierher.',
			group: 'trial',
			name: 'trial',
			title: 'Probetraining',
			type: 'localeRichText',
		}),
		defineField({
			description: 'Wie in der Beitragsordnung.',
			group: 'fees',
			name: 'fees',
			of: [fee],
			title: 'Beiträge',
			type: 'array',
		}),
		defineField({
			description: 'Zum Beispiel, seit wann die Beiträge gelten.',
			group: 'fees',
			name: 'feesNote',
			title: 'Hinweis zu den Beiträgen',
			type: 'localeText',
		}),
		defineField({
			description: 'Wie und wo der unterschriebene Antrag abgegeben wird.',
			group: 'forms',
			name: 'handIn',
			title: 'Abgabe',
			type: 'localeRichText',
		}),
		{
			...downloadsField,
			description: 'Die Anträge zum Ausdrucken.',
			group: 'forms',
			title: 'Anträge auf Papier',
		},
		{ ...questionsField, group: 'questions' },
		defineField({
			fields: [
				defineLabel('trial', 'Überschrift Probetraining', 'Probetraining'),
				defineLabel('handIn', 'Überschrift der Abgabe', 'So gibst du den Antrag ab'),
				defineLabel('forms', 'Überschrift der Anträge', 'Anträge auf Papier'),
				defineLabel('fees', 'Überschrift der Beiträge', 'Beiträge'),
				defineLabel('questions', 'Überschrift der Fragen', 'Häufige Fragen'),
			],
			group: 'headings',
			name: 'labels',
			title: 'Überschriften',
			type: 'object',
			validation: (rule) => rule.required().error('Die Überschriften sind erforderlich.'),
		}),
		reviewField,
	],
	groups: [
		{ default: true, name: 'hero', title: 'Einstieg' },
		{ name: 'trial', title: 'Probetraining' },
		{ name: 'fees', title: 'Beiträge' },
		{ name: 'forms', title: 'Anträge' },
		{ name: 'questions', title: 'Fragen' },
		{ name: 'headings', title: 'Überschriften' },
	],
	icon: AddUserIcon,
	name: 'membershipPage',
	preview: { select: { media: 'hero.photo', title: 'title.de' } },
	title: 'Mitglied werden',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
