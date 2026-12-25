import { ComposeIcon } from '@sanity/icons/Compose';
import { defineField } from 'sanity';

import { defineFormHeading, defineFormPage, defineFormText } from '../lib/form-page.ts';
import { requireGerman } from '../lib/validation.ts';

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
		defineField({
			description:
				'Für alle, die nicht drucken können: Das ausgefüllte PDF geht per E-Mail an die Mannschaft oder Gruppe. Ohne diese Texte fehlt der Bereich.',
			fields: [
				defineFormHeading({
					initial: 'Du kannst nicht drucken?',
					name: 'title',
					title: 'Überschrift',
				}),
				defineFormText({
					description:
						'Muss sagen, dass der Trainer den ganzen Antrag mit der Bankverbindung bekommt.',
					name: 'note',
					title: 'Hinweis vor dem Senden',
				}),
				defineField({
					initialValue: { de: 'Antrag an den Trainer senden' },
					name: 'button',
					title: 'Button',
					type: 'localeString',
					validation: (rule) => rule.custom(requireGerman('Der Button ist erforderlich.')),
				}),
				defineField({
					description: 'Steht nach dem Senden dort: wie es jetzt weitergeht.',
					name: 'success',
					title: 'Bestätigung',
					type: 'localeText',
					validation: (rule) => rule.custom(requireGerman('Die Bestätigung ist erforderlich.')),
				}),
			],
			name: 'coach',
			options: { collapsed: false, collapsible: true },
			title: 'Antrag an den Trainer senden',
			type: 'object',
		}),
	],
	heading: 'Dein Antrag',
	help: 'Das brauchst du',
	helpExample: 'was man zum Ausfüllen bereithalten sollte.',
	icon: ComposeIcon,
	name: 'applicationPage',
	title: 'Online-Antrag',
});
