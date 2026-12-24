import { AddUserIcon } from '@sanity/icons/AddUser';
import { defineArrayMember, defineField, defineType } from 'sanity';

import {
	defineLabel,
	defineLabelsField,
	defineTitleField,
	downloadsField,
	heroField,
	questionsField,
	reviewField,
	stepsField,
	teaserField,
	searchField,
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
		{ ...searchField, group: 'hero' },
		{ ...heroField, group: 'hero' },
		{ ...stepsField, group: 'hero' },
		defineField({
			description:
				'Der Weg zum Online-Antrag. Er steht erst auf der Seite, wenn das Ziel des Buttons veröffentlicht ist.',
			fields: [
				defineField({
					name: 'title',
					title: 'Überschrift',
					type: 'localeString',
					validation: (rule) => rule.custom(requireGerman('Die Überschrift ist erforderlich.')),
				}),
				defineField({ name: 'text', title: 'Text', type: 'localeText' }),
				defineField({
					name: 'button',
					title: 'Button',
					type: 'siteLink',
					validation: (rule) => rule.required().error('Der Button ist erforderlich.'),
				}),
			],
			group: 'forms',
			name: 'online',
			options: { collapsed: false, collapsible: true },
			title: 'Online ausfüllen',
			type: 'object',
		}),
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
		defineField({
			description:
				'Führt zum Hochladen des Antrags. Er fehlt, solange sein Ziel nicht veröffentlicht ist.',
			group: 'forms',
			name: 'handInButton',
			title: 'Button unter der Abgabe',
			type: 'siteLink',
		}),
		{
			...downloadsField,
			description: 'Die Anträge zum Ausdrucken.',
			group: 'forms',
			title: 'Anträge auf Papier',
		},
		{
			...downloadsField,
			description: 'Was für alle Mitglieder gilt, z. B. Satzung, Datenschutz- und Beitragsordnung.',
			group: 'forms',
			name: 'rules',
			title: 'Satzung und Ordnungen',
		},
		{ ...questionsField, group: 'questions' },
		defineLabelsField({
			fields: [
				defineLabel('trial', 'Überschrift Probetraining', 'Probetraining'),
				defineLabel('handIn', 'Überschrift der Abgabe', 'So gibst du den Antrag ab'),
				defineLabel('forms', 'Überschrift der Anträge', 'Anträge auf Papier'),
				defineLabel('rules', 'Überschrift der Satzung und Ordnungen', 'Satzung und Ordnungen'),
				defineLabel('fees', 'Überschrift der Beiträge', 'Beiträge'),
				defineLabel('questions', 'Überschrift der Fragen', 'Häufige Fragen'),
			],
			group: 'headings',
			title: 'Überschriften',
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
