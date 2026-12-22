import { ImageIcon } from '@sanity/icons/Image';
import type { CustomValidatorResult } from 'sanity';
import { defineField, defineType } from 'sanity';

import { requireGerman } from '../lib/validation.ts';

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
	const hasImage = typeof parent === 'object' && parent !== null && 'asset' in parent;

	return hasImage ? requireGerman('Die Bildbeschreibung ist erforderlich.')(value) : true;
}

export const photo = defineType({
	fields: [
		defineField({
			description:
				'Was ist zu sehen? Wichtig für blinde Menschen und wenn das Bild nicht lädt. Keine Namen von Kindern.',
			name: 'alt',
			title: 'Bildbeschreibung',
			type: 'localeString',
			validation: (rule) => rule.custom(validateAlt),
		}),
		defineField({
			description: 'Wer hat das Bild gemacht?',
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
