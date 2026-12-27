import { LinkIcon } from '@sanity/icons/Link';
import { defineField, defineType, type FieldDefinition } from 'sanity';

import { requireGerman } from '../lib/validation.ts';

const anchorPattern = /^[a-z][\da-z-]*$/u;

/**
 * Tells a link to another address from one to a page of the site, the default.
 *
 * @param link - The link.
 * @returns Whether the link leads to another address.
 */
export function isExternalLink(link: unknown): boolean {
	return typeof link === 'object' && link !== null && 'kind' in link && link.kind === 'external';
}

/**
 * Checks that a link to the own site names its page.
 *
 * @param value - The reference to the page.
 * @param context - The validation context.
 * @param context.parent - The link.
 * @returns `true` or the message for the editor.
 */
export function validateLinkPage(value: unknown, { parent }: { parent?: unknown }): string | true {
	return isExternalLink(parent) || value !== undefined ? true : 'Bitte eine Seite auswählen.';
}

/**
 * Checks that a link to another site has an address.
 *
 * @param value - The address.
 * @param context - The validation context.
 * @param context.parent - The link.
 * @returns `true` or the message for the editor.
 */
export function validateLinkUrl(
	value: string | undefined,
	{ parent }: { parent?: unknown },
): string | true {
	return !isExternalLink(parent) || value !== undefined ? true : 'Bitte eine Adresse eintragen.';
}

/**
 * Checks the name of a section. An empty field passes.
 *
 * @param value - The name of the section.
 * @returns `true` or the message for the editor.
 */
export function validateAnchor(value: string | undefined): string | true {
	return value === undefined || anchorPattern.test(value)
		? true
		: 'Nur Kleinbuchstaben, Ziffern und Bindestriche, ohne „#“, z. B. „probetraining“.';
}

/**
 * The fields that say where a link leads: to a page of the site or to another address.
 *
 * @returns The fields.
 */
export function linkTargetFields(): FieldDefinition[] {
	return [
		defineField({
			initialValue: 'internal',
			name: 'kind',
			options: {
				layout: 'radio',
				list: [
					{ title: 'Seite dieser Website', value: 'internal' },
					{ title: 'Andere Adresse', value: 'external' },
				],
			},
			title: 'Wohin führt der Link?',
			type: 'string',
		}),
		defineField({
			description: 'Ist die Seite nicht veröffentlicht, lässt die Website den Link weg.',
			hidden: ({ parent }) => isExternalLink(parent),
			name: 'page',
			options: { disableNew: true },
			title: 'Seite',
			to: [
				{ type: 'clubPage' },
				{ type: 'homePage' },
				{ type: 'membershipPage' },
				{ type: 'applicationPage' },
				{ type: 'uploadPage' },
				{ type: 'offersPage' },
				{ type: 'contactPage' },
				{ type: 'sectionPage' },
				{ type: 'page' },
				{ type: 'department' },
				{ type: 'group' },
				{ type: 'newsArticle' },
			],
			type: 'reference',
			validation: (rule) => rule.custom(validateLinkPage),
			// Two pages may link to each other. A strong reference would keep both from being published.
			weak: true,
		}),
		defineField({
			description:
				'Nur, wenn der Link zu einem Abschnitt der Seite springen soll, z. B. „probetraining“.',
			hidden: ({ parent }) => isExternalLink(parent),
			name: 'anchor',
			title: 'Abschnitt',
			type: 'string',
			validation: (rule) => rule.custom(validateAnchor),
		}),
		defineField({
			description: 'Zum Beispiel https://…, mailto:… oder tel:…',
			hidden: ({ parent }) => !isExternalLink(parent),
			name: 'url',
			title: 'Adresse',
			type: 'url',
			validation: (rule) => [
				rule.uri({ scheme: ['https', 'http', 'mailto', 'tel'] }),
				rule.custom(validateLinkUrl),
			],
		}),
	];
}

/** A link with a label: an entry of a menu or a button. */
export const siteLink = defineType({
	fields: [
		defineField({
			name: 'label',
			title: 'Beschriftung',
			type: 'localeString',
			validation: (rule) => rule.custom(requireGerman('Die Beschriftung ist erforderlich.')),
		}),
		...linkTargetFields(),
	],
	icon: LinkIcon,
	name: 'siteLink',
	preview: { select: { subtitle: 'url', title: 'label.de' } },
	title: 'Link',
	type: 'object',
});
