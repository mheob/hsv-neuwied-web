import { ImageIcon } from '@sanity/icons/Image';
import type { CustomValidatorResult } from 'sanity';
import { defineField, defineType } from 'sanity';

import { requireGerman } from '../lib/validation.ts';

function hasImage(photoValue: unknown): boolean {
	return typeof photoValue === 'object' && photoValue !== null && 'asset' in photoValue;
}

/**
 * Hides the questions about a photo until there is one.
 *
 * @param context - The context of the field.
 * @param context.parent - The photo.
 * @returns Whether the field is hidden.
 */
export function isHiddenWithoutImage({ parent }: { parent?: unknown }): boolean {
	return !hasImage(parent);
}

function showsPeople(photoValue: unknown): boolean {
	return (
		typeof photoValue === 'object' &&
		photoValue !== null &&
		'people' in photoValue &&
		(photoValue.people === 'adults' || photoValue.people === 'children')
	);
}

/**
 * Hides the consent unless the photo shows recognizable people.
 *
 * @param context - The context of the field.
 * @param context.parent - The photo.
 * @returns Whether the field is hidden.
 */
export function isConsentHidden({ parent }: { parent?: unknown }): boolean {
	return !hasImage(parent) || !showsPeople(parent);
}

/**
 * Checks that an uploaded photo has a description. An empty optional photo needs none.
 *
 * @param value - The description.
 * @param context - The validation context.
 * @param context.parent - The photo.
 * @returns `true` or the message for the editor.
 */
export function validateAlt(
	value: unknown,
	{ parent }: { parent?: unknown },
): CustomValidatorResult {
	return hasImage(parent) ? requireGerman('Die Bildbeschreibung ist erforderlich.')(value) : true;
}

/**
 * Checks that the editor says who is on an uploaded photo. The four-eyes step depends on it.
 *
 * @param value - The choice.
 * @param context - The validation context.
 * @param context.parent - The photo.
 * @returns `true` or the message for the editor.
 */
export function validatePeople(
	value: string | undefined,
	{ parent }: { parent?: unknown },
): string | true {
	return hasImage(parent) && value === undefined ? 'Bitte angeben, wer zu sehen ist.' : true;
}

/**
 * Checks that the consent is confirmed for a photo of recognizable people.
 *
 * @param value - Whether the consent exists.
 * @param context - The validation context.
 * @param context.parent - The photo.
 * @returns `true` or the message for the editor.
 */
export function validateConsent(
	value: boolean | undefined,
	{ parent }: { parent?: unknown },
): string | true {
	return hasImage(parent) && showsPeople(parent) && value !== true
		? 'Ohne Einwilligung aller Abgebildeten darf das Foto nicht auf die Website.'
		: true;
}

export const photo = defineType({
	fields: [
		defineField({
			description:
				'Was ist zu sehen? Wichtig für blinde Menschen und wenn das Bild nicht lädt. Keine Namen von Kindern.',
			hidden: isHiddenWithoutImage,
			name: 'alt',
			title: 'Bildbeschreibung',
			type: 'localeString',
			validation: (rule) => rule.custom(validateAlt),
		}),
		defineField({
			description: 'Fotos von Kindern und Jugendlichen gibt eine zweite Person frei.',
			hidden: isHiddenWithoutImage,
			name: 'people',
			options: {
				layout: 'radio',
				list: [
					{ title: 'Niemand ist zu erkennen', value: 'none' },
					{ title: 'Nur Erwachsene', value: 'adults' },
					{ title: 'Auch Kinder oder Jugendliche', value: 'children' },
				],
			},
			title: 'Wer ist zu sehen?',
			type: 'string',
			validation: (rule) => rule.custom(validatePeople),
		}),
		defineField({
			description: 'Bei Kindern und Jugendlichen von den Eltern, schriftlich und abgelegt.',
			hidden: isConsentHidden,
			initialValue: false,
			name: 'hasConsent',
			title: 'Die Einwilligung aller Abgebildeten liegt vor',
			type: 'boolean',
			validation: (rule) => rule.custom(validateConsent),
		}),
		defineField({
			description: 'Wer hat das Bild gemacht?',
			hidden: isHiddenWithoutImage,
			name: 'credit',
			title: 'Bildnachweis',
			type: 'string',
		}),
	],
	icon: ImageIcon,
	name: 'photo',
	options: { hotspot: true },
	preview: { select: { media: 'asset', title: 'alt.de' } },
	title: 'Foto',
	type: 'image',
});
