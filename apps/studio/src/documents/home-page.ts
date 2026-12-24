import { HomeIcon } from '@sanity/icons/Home';
import type { CustomValidatorResult, FieldDefinition } from 'sanity';
import { defineArrayMember, defineField, defineType } from 'sanity';

import {
	defineLinksField,
	heroField,
	reviewField,
	stepsField,
	teaserField,
	searchField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { requireGerman } from '../lib/validation.ts';

const maxButtons = 2;
const maxAge = 99;

/**
 * Defines a section of the home page. Its heading is required, because it names the section.
 *
 * @param name - The name of the field.
 * @param title - The label for the editor.
 * @param fields - The fields below the heading.
 * @returns The section.
 */
function defineSection(
	name: string,
	title: string,
	fields: FieldDefinition[],
): FieldDefinition<'object'> {
	return defineField({
		fields: [
			defineField({
				name: 'title',
				title: 'Überschrift',
				type: 'localeString',
				validation: (rule) => rule.custom(requireGerman('Die Überschrift ist erforderlich.')),
			}),
			...fields,
		],
		group: name,
		name,
		title,
		type: 'object',
		validation: (rule) => rule.required().error(`Der Abschnitt „${title}“ ist erforderlich.`),
	});
}

/**
 * Checks that the upper age of a button is not below the lower one.
 *
 * @param value - The button of the offer finder.
 * @returns `true` or the message for the editor.
 */
export function validateAges(
	value: { maxAge?: number; minAge?: number } | undefined,
): CustomValidatorResult {
	const { maxAge: max, minAge: min } = value ?? {};

	return min !== undefined && max !== undefined && max < min
		? { message: 'Das Höchstalter liegt unter dem Mindestalter.', path: ['maxAge'] }
		: true;
}

function defineAgeField(name: string, title: string): FieldDefinition<'number'> {
	return defineField({
		description: 'Leer lassen, wenn es keine Grenze gibt.',
		name,
		title,
		type: 'number',
		validation: (rule) => rule.integer().min(0).max(maxAge),
	});
}

const agesField = defineField({
	description:
		'Ein Klick zeigt alle Mannschaften und Gruppen, die zu diesem Alter passen. Ein Button ohne passendes Angebot erscheint nicht.',
	name: 'ages',
	of: [
		defineArrayMember({
			fields: [
				defineField({
					description: 'Zum Beispiel „5 bis 10 Jahre“ oder „Für mich“.',
					name: 'label',
					title: 'Beschriftung',
					type: 'localeString',
					validation: (rule) => rule.custom(requireGerman('Die Beschriftung ist erforderlich.')),
				}),
				defineAgeField('minAge', 'Von (Jahre)'),
				defineAgeField('maxAge', 'Bis einschließlich (Jahre)'),
				defineField({
					description: 'Ohne Auswahl ist es der erste Button.',
					initialValue: false,
					name: 'isPreselected',
					title: 'Beim Öffnen der Seite ausgewählt',
					type: 'boolean',
				}),
			],
			name: 'age',
			preview: { select: { title: 'label.de' } },
			title: 'Alter',
			type: 'object',
			validation: (rule) => rule.custom(validateAges),
		}),
	],
	title: 'Alter zur Auswahl',
	type: 'array',
	validation: (rule) => rule.required().min(1).error('Mindestens ein Alter ist erforderlich.'),
});

const leadField = defineField({ name: 'lead', title: 'Text', type: 'localeText' });

const photosField = defineField({
	description: 'Das erste Foto steht groß. Am besten passen fünf.',
	name: 'photos',
	of: [defineArrayMember({ type: 'photo' })],
	options: { layout: 'grid' },
	title: 'Fotos',
	type: 'array',
});

/** The texts, buttons and photos of the home page. Teams, news and partners come from their lists. */
export const homePage = defineType({
	fields: [
		{ ...heroField, group: 'hero' },
		{
			...teaserField,
			description: 'Ein bis zwei Sätze. Sie stehen als Beschreibung in Suchmaschinen.',
			group: 'hero',
		},
		{ ...searchField, group: 'hero' },
		defineSection('offers', 'Angebotsfinder', [
			leadField,
			agesField,
			defineField({
				description:
					'Steht statt der Karten, wenn zu einem Geburtsjahr nichts passt, z. B. „Schreib uns, wir helfen dir gern weiter.“',
				name: 'noMatch',
				title: 'Hinweis ohne passendes Angebot',
				type: 'localeText',
			}),
			defineLinksField({
				description: 'Steht neben der Überschrift, z. B. „Alle Angebote ansehen“.',
				max: 1,
				name: 'links',
				title: 'Link',
			}),
		]),
		defineSection('membership', 'Mitglied werden', [
			leadField,
			defineField({ name: 'photo', title: 'Foto', type: 'photo' }),
			stepsField,
			defineLinksField({ max: maxButtons, name: 'buttons', title: 'Buttons' }),
		]),
		defineSection('gallery', 'Fotos', [photosField]),
		defineSection('news', 'Aktuelles', [
			defineLinksField({
				description: 'Steht neben der Überschrift, z. B. „Alle Meldungen“.',
				max: 1,
				name: 'links',
				title: 'Link',
			}),
			defineField({
				description: 'Die kleine Zeile über der Überschrift der Karte, z. B. „Social Media“.',
				name: 'socialEyebrow',
				title: 'Social Media: Dachzeile',
				type: 'localeString',
			}),
			defineField({
				description: 'Die Überschrift der Karte neben den Meldungen, z. B. „Mehr vom Platz“.',
				name: 'socialTitle',
				title: 'Social Media: Überschrift',
				type: 'localeString',
			}),
			defineField({ name: 'socialLead', title: 'Social Media: Text', type: 'localeText' }),
			defineLinksField({
				max: maxButtons,
				name: 'socialLinks',
				title: 'Social Media: Links',
			}),
		]),
		defineSection('partners', 'Partner', [
			defineLinksField({
				description: 'Steht neben der Überschrift, z. B. „Partner werden“.',
				max: 1,
				name: 'links',
				title: 'Link',
			}),
		]),
		reviewField,
	],
	groups: [
		{ default: true, name: 'hero', title: 'Einstieg' },
		{ name: 'offers', title: 'Angebotsfinder' },
		{ name: 'membership', title: 'Mitglied werden' },
		{ name: 'gallery', title: 'Fotos' },
		{ name: 'news', title: 'Aktuelles' },
		{ name: 'partners', title: 'Partner' },
	],
	icon: HomeIcon,
	name: 'homePage',
	preview: { prepare: () => ({ title: 'Startseite' }) },
	title: 'Startseite',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
