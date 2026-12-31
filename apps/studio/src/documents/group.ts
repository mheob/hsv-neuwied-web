import { ageClasses } from '@hsv-web/shared';
import { UsersIcon } from '@sanity/icons/Users';
import type { SanityDocument } from 'sanity';
import { defineArrayMember, defineField, defineType } from 'sanity';

import {
	defineEmailField,
	defineTitleField,
	reviewField,
	slugField,
	sortOrderField,
	sortOrderings,
	teaserField,
	searchField,
} from '../lib/fields.ts';
import { validateReview } from '../lib/review.ts';
import { validateClubEmail } from '../lib/validation.ts';

const maxAge = 99;

const groupPhotoFormat = { height: 9, width: 16 };

/** How far a photo may be off 16:9, as a share of it. Covers rounded sizes and hand-set crops. */
const ratioTolerance = 0.01;

/** The size of an image is the end of its reference: `image-<id>-<width>x<height>-<format>`. */
const imageSizePattern = /-(?<width>\d+)x(?<height>\d+)-[a-z\d]+$/u;

interface CroppedImage {
	asset?: { _ref?: string };
	crop?: { bottom?: number; left?: number; right?: number; top?: number };
}

const partnerClub = defineArrayMember({
	fields: [
		defineField({
			name: 'name',
			title: 'Verein',
			type: 'string',
			validation: (rule) => rule.required().error('Der Verein ist erforderlich.'),
		}),
		defineField({ name: 'url', title: 'Website', type: 'url' }),
	],
	name: 'partnerClub',
	title: 'Partnerverein',
	type: 'object',
});

function isYouthTeam(document: Partial<SanityDocument> | undefined): boolean {
	return document?.kind === 'youthTeam';
}

/**
 * Checks that the age class is set for a youth team. The birth years are computed from it.
 *
 * @param value - The age class.
 * @param context - The validation context.
 * @param context.document - The group.
 * @returns `true` or the message for the editor.
 */
export function validateAgeClass(
	value: string | undefined,
	{ document }: { document?: Partial<SanityDocument> },
): string | true {
	return isYouthTeam(document) && value === undefined
		? 'Eine Jugendmannschaft braucht eine Altersklasse.'
		: true;
}

/**
 * Checks that the upper age is not below the lower one.
 *
 * @param value - The upper age.
 * @param context - The validation context.
 * @param context.document - The group.
 * @returns `true` or the message for the editor.
 */
export function validateMaxAge(
	value: number | undefined,
	{ document }: { document?: Partial<SanityDocument> },
): string | true {
	const minAge = document?.minAge;

	return value !== undefined && typeof minAge === 'number' && value < minAge
		? 'Das Höchstalter liegt unter dem Mindestalter.'
		: true;
}

/**
 * Measures a photo as the website gets it, so after the crop of the Studio.
 *
 * @param image - The photo.
 * @returns The size, or nothing without an image.
 */
function getCroppedSize(
	image: CroppedImage | undefined,
): { height: number; isCropped: boolean; width: number } | null {
	// oxlint-disable-next-line no-underscore-dangle -- the reference of Sanity
	const size = imageSizePattern.exec(image?.asset?._ref ?? '')?.groups;
	if (size === undefined) {
		return null;
	}

	const { bottom = 0, left = 0, right = 0, top = 0 } = image?.crop ?? {};

	return {
		height: Number(size.height) * (1 - top - bottom),
		isCropped: bottom + left + right + top > 0,
		width: Number(size.width) * (1 - left - right),
	};
}

/**
 * Checks that the group photo is 16:9 after the crop of the Studio, so every profile looks the same
 * and nobody at the edge is cut off. An empty photo passes.
 *
 * @param value - The photo.
 * @returns `true` or the message for the editor.
 */
export function validateGroupPhoto(value: CroppedImage | undefined): string | true {
	const size = getCroppedSize(value);
	if (size === null) {
		return true;
	}

	const ratio = size.width / size.height;
	const expected = groupPhotoFormat.width / groupPhotoFormat.height;
	if (Math.abs(ratio / expected - 1) <= ratioTolerance) {
		return true;
	}

	const subject = size.isCropped ? 'Nach dem Zuschnitt sind es' : 'Dieses Foto hat';

	return `Das Gruppenfoto braucht das Format 16:9, zum Beispiel 2560 × 1440 Pixel. ${subject} ${Math.round(size.width)} × ${Math.round(size.height)} Pixel.`;
}

/** The profile of a team or group: who it is for, when and where it trains and whom to ask. */
export const group = defineType({
	fields: [
		defineField({
			group: 'profile',
			name: 'department',
			title: 'Abteilung',
			to: [{ type: 'department' }],
			type: 'reference',
			validation: (rule) => rule.required().error('Die Abteilung ist erforderlich.'),
		}),
		{ ...defineTitleField('Name'), group: 'profile' },
		{ ...slugField, group: 'profile' },
		defineField({
			group: 'profile',
			name: 'kind',
			options: {
				layout: 'radio',
				list: [
					{ title: 'Jugendmannschaft (G bis A)', value: 'youthTeam' },
					{ title: 'Seniorenmannschaft', value: 'seniorTeam' },
					{ title: 'Gruppe oder Kurs', value: 'course' },
				],
			},
			title: 'Art',
			type: 'string',
			validation: (rule) => rule.required().error('Die Art ist erforderlich.'),
		}),
		defineField({
			description: 'Die Jahrgänge berechnet die Website daraus für jede Saison selbst.',
			group: 'profile',
			hidden: ({ document }) => !isYouthTeam(document),
			name: 'ageClass',
			options: { list: ageClasses.map((value) => ({ title: `${value}-Jugend`, value })) },
			title: 'Altersklasse',
			type: 'string',
			validation: (rule) => rule.custom(validateAgeClass),
		}),
		defineField({
			description: 'Für den Angebotsfinder. Leer lassen, wenn es keine Untergrenze gibt.',
			group: 'profile',
			hidden: ({ document }) => isYouthTeam(document),
			name: 'minAge',
			title: 'Mindestalter',
			type: 'number',
			validation: (rule) => rule.integer().min(0).max(maxAge),
		}),
		defineField({
			description: 'Für den Angebotsfinder. Leer lassen, wenn es keine Obergrenze gibt.',
			group: 'profile',
			hidden: ({ document }) => isYouthTeam(document),
			name: 'maxAge',
			title: 'Höchstalter',
			type: 'number',
			validation: (rule) => [rule.integer().min(0).max(maxAge), rule.custom(validateMaxAge)],
		}),
		{ ...teaserField, group: 'profile' },
		{ ...searchField, group: 'profile' },
		defineField({
			description:
				'Im Format 16:9, zum Beispiel 2560 × 1440 Pixel. Ein Zuschnitt im Studio zählt mit.',
			group: 'profile',
			name: 'photo',
			title: 'Gruppenfoto',
			type: 'photo',
			validation: (rule) => rule.custom(validateGroupPhoto),
		}),
		defineField({
			group: 'profile',
			name: 'description',
			title: 'Beschreibung',
			type: 'localeRichText',
		}),
		defineField({
			description: 'Nur bei einer Jugendspielgemeinschaft (JSG) mit anderen Vereinen.',
			group: 'profile',
			name: 'partnerClubs',
			of: [partnerClub],
			title: 'Spielgemeinschaft mit',
			type: 'array',
		}),
		{ ...sortOrderField, group: 'profile' },
		defineField({
			group: 'training',
			name: 'trainingTimes',
			of: [defineArrayMember({ type: 'trainingTime' })],
			title: 'Trainingszeiten',
			type: 'array',
		}),
		defineField({
			description: 'Zum Beispiel, was man zum ersten Training mitbringt.',
			group: 'training',
			name: 'trainingNote',
			title: 'Hinweis zum Training',
			type: 'localeText',
		}),
		defineField({
			description: 'Link zur Mannschaft auf fussball.de. Spielpläne stehen nur dort.',
			group: 'training',
			hidden: ({ document }) => document?.kind === 'course',
			name: 'fixturesUrl',
			title: 'Spielplan',
			type: 'url',
			validation: (rule) => rule.uri({ scheme: ['https'] }),
		}),
		defineField({
			group: 'contact',
			name: 'contacts',
			of: [defineArrayMember({ type: 'contact' })],
			title: 'Ansprechpersonen',
			type: 'array',
			validation: (rule) =>
				rule.required().min(1).error('Mindestens eine Ansprechperson ist erforderlich.'),
		}),
		{
			...defineEmailField(
				'An diese Adresse gehen Anfragen über das Kontaktformular der Gruppe und Mitgliedsanträge zum Ausdrucken, auch mit Bankverbindung. Sie steht auch bei Ansprechpersonen ohne eigene Vereinsadresse.',
			),
			group: 'contact',
			validation: (rule) => [
				rule.required().error('Die E-Mail-Adresse ist erforderlich.'),
				rule.custom(validateClubEmail),
			],
		},
		reviewField,
	],
	groups: [
		{ default: true, name: 'profile', title: 'Steckbrief' },
		{ name: 'training', title: 'Training' },
		{ name: 'contact', title: 'Kontakt' },
	],
	icon: UsersIcon,
	name: 'group',
	orderings: sortOrderings,
	preview: { select: { media: 'photo', subtitle: 'department.title.de', title: 'title.de' } },
	title: 'Mannschaft oder Gruppe',
	type: 'document',
	validation: (rule) => rule.custom(validateReview),
});
