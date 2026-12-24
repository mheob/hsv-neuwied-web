import { ComposeIcon } from '@sanity/icons/Compose';
import { defineField } from 'sanity';

import { defineFormHeading, defineFormPage, defineFormText } from '../lib/form-page.ts';

/** The application for a membership as a form. */
export const applicationPage = defineFormPage({
	button: 'Antrag als PDF erstellen',
	fields: [
		defineFormHeading({
			initial: 'Dein Antrag ist fertig',
			name: 'resultTitle',
			title: 'Überschrift über dem fertigen PDF',
		}),
		defineFormText({
			description: 'Wie es nach dem Ausfüllen weitergeht: drucken, unterschreiben, abgeben.',
			name: 'result',
			title: 'Text zum fertigen PDF',
		}),
		defineField({
			description:
				'Führt nach dem Ausfüllen zum Hochladen. Er fehlt, solange sein Ziel nicht veröffentlicht ist.',
			name: 'uploadButton',
			title: 'Button zum Hochladen',
			type: 'siteLink',
		}),
	],
	heading: 'Dein Antrag',
	help: 'Das brauchst du',
	helpExample: 'was man zum Ausfüllen bereithalten sollte.',
	icon: ComposeIcon,
	name: 'applicationPage',
	title: 'Online-Antrag',
});
