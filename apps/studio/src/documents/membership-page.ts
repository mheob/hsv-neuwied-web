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

const priceFormat = new Intl.NumberFormat('de', { currency: 'EUR', style: 'currency' });

const intervals = [
	{ title: 'im Jahr', value: 'year' },
	{ title: 'einmalig', value: 'once' },
];

/** What the calculator has to know to add up the fees of a family. */
const feeKinds = [
	{ title: 'Aktiv ab 19', value: 'activeAdult' },
	{ title: 'Aktiv unter 19', value: 'activeYouth' },
	{ title: 'Passiv', value: 'passive' },
	{ title: 'Familienmitglied aktiv', value: 'familyActive' },
	{ title: 'Familienmitglied passiv ab 16', value: 'familyPassive' },
	{ title: 'Familienmitglied passiv unter 16', value: 'familyChild' },
	{ title: 'Höchstbetrag je Familie', value: 'familyMaximum' },
	{ title: 'Aufnahmegebühr Fußball', value: 'footballAdmission' },
];

/**
 * Checks that the calculator finds only one amount for each kind of fee.
 *
 * @param fees - The list of fees.
 * @returns `true` or the message for the editor.
 */
export function validateFeeKinds(fees: readonly unknown[] | undefined): string | true {
	const kinds = (fees ?? []).flatMap((fee) =>
		typeof fee === 'object' && fee !== null && 'kind' in fee && typeof fee.kind === 'string'
			? [fee.kind]
			: [],
	);

	return new Set(kinds).size === kinds.length
		? true
		: 'Im Beitragsrechner darf jede Art nur einmal vorkommen.';
}

const fee = defineArrayMember({
	fields: [
		defineField({
			name: 'label',
			title: 'Für wen oder was',
			type: 'localeString',
			validation: (rule) => rule.custom(requireGerman('Die Bezeichnung ist erforderlich.')),
		}),
		defineField({
			description: 'Nur die Zahl. Bei 0 steht auf der Website „frei“.',
			name: 'price',
			title: 'Betrag in Euro',
			type: 'number',
			validation: (rule) => [
				rule.required().error('Der Betrag ist erforderlich.'),
				rule
					.min(0)
					.precision(2)
					.error('Bitte einen Betrag ab 0 mit höchstens zwei Nachkommastellen.'),
			],
		}),
		defineField({
			initialValue: 'year',
			name: 'interval',
			options: { layout: 'radio', list: intervals },
			title: 'Zeitraum',
			type: 'string',
			validation: (rule) => rule.required().error('Der Zeitraum ist erforderlich.'),
		}),
		defineField({
			description:
				'Wofür der Beitragsrechner diesen Betrag nimmt. Er erscheint erst, wenn alle Arten in der Liste vorkommen. Leer lassen, wenn der Beitrag nur in der Liste steht.',
			name: 'kind',
			options: { list: feeKinds },
			title: 'Art im Beitragsrechner',
			type: 'string',
		}),
	],
	name: 'fee',
	preview: {
		prepare: ({ interval, price, title }) => ({
			subtitle:
				typeof price === 'number'
					? `${priceFormat.format(price)} ${intervals.find(({ value }) => value === interval)?.title ?? ''}`
					: 'Betrag fehlt',
			title,
		}),
		select: { interval: 'interval', price: 'price', title: 'label.de' },
	},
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
			validation: (rule) => rule.custom(validateFeeKinds),
		}),
		defineField({
			description: 'Zum Beispiel, seit wann die Beiträge gelten.',
			group: 'fees',
			name: 'feesNote',
			title: 'Hinweis zu den Beiträgen',
			type: 'localeText',
		}),
		defineField({
			description:
				'Rechnet mit den Beträgen aus der Liste oben. Ohne Überschrift erscheint er nicht.',
			fields: [
				defineField({ name: 'title', title: 'Überschrift', type: 'localeString' }),
				defineField({
					description: 'Zum Beispiel, wer als Familie zählt.',
					name: 'text',
					title: 'Text',
					type: 'localeText',
				}),
				defineField({
					description: 'Steht unter dem Ergebnis: dass die Beitragsordnung maßgeblich ist.',
					name: 'note',
					title: 'Hinweis',
					type: 'localeText',
				}),
			],
			group: 'fees',
			name: 'calculator',
			options: { collapsed: false, collapsible: true },
			title: 'Beitragsrechner',
			type: 'object',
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
