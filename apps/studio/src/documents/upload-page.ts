import { UploadIcon } from '@sanity/icons/Upload';

import { defineFormHeading, defineFormPage, defineFormText } from '../lib/form-page.ts';

/** Hands in the signed application and the passport photo. */
export const uploadPage = defineFormPage({
	button: 'Antrag hochladen',
	fields: [
		defineFormHeading({
			initial: 'Dein Antrag ist angekommen',
			name: 'successTitle',
			title: 'Überschrift nach dem Hochladen',
		}),
		defineFormText({
			description: 'Wie es nach dem Hochladen weitergeht.',
			name: 'success',
			title: 'Text nach dem Hochladen',
		}),
	],
	heading: 'Unterschriebener Antrag',
	help: 'So gelingt es',
	helpExample: 'worauf es beim Fotografieren ankommt.',
	icon: UploadIcon,
	name: 'uploadPage',
	title: 'Antrag hochladen',
});
