import { HomeIcon } from '@sanity/icons/Home';
import type { FieldDefinition } from 'sanity';
import { defineArrayMember, defineField, defineType } from 'sanity';

import {
	defineLinksField,
	heroField,
	reviewField,
	stepsField,
	teaserField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { requireGerman } from '../lib/validation.ts';

const maxButtons = 2;

/**
 * Defines a section of the home page. Its heading is required, because the section always appears.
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

const leadField = defineField({ name: 'lead', title: 'Text', type: 'localeText' });

const photosField = defineField({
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
		defineSection('offers', 'Angebotsfinder', [
			leadField,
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
