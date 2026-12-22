import { MenuIcon } from '@sanity/icons/Menu';
import { defineField, defineType } from 'sanity';

import { defineLinksField } from '../lib/fields.ts';

const maxMenuEntries = 7;

/** The header of every page. */
export const navigation = defineType({
	fields: [
		defineLinksField({
			description: 'Die Reihenfolge lässt sich durch Ziehen ändern.',
			max: maxMenuEntries,
			name: 'mainMenu',
			title: 'Hauptmenü',
		}),
		defineField({
			description: 'Der Button neben dem Menü, z. B. „Probetraining“.',
			name: 'button',
			title: 'Button',
			type: 'siteLink',
		}),
	],
	icon: MenuIcon,
	name: 'navigation',
	preview: { prepare: () => ({ title: 'Kopfzeile' }) },
	title: 'Kopfzeile',
	type: 'document',
});
