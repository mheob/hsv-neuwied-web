/* Creates the PDF in the browser. Loaded only when somebody uses the form, because the code for PDF
   files and fonts is large. */
import latinFont from '@fontsource/barlow/files/barlow-latin-500-normal.woff?url';
import latinExtFont from '@fontsource/barlow/files/barlow-latin-ext-500-normal.woff?url';
import vietnameseFont from '@fontsource/barlow/files/barlow-vietnamese-500-normal.woff?url';

import footballForm from '#/assets/application/football.pdf?url';
import generalForm from '#/assets/application/general.pdf?url';

import type { Entries } from './entries.ts';
import { fillApplication, getFormKind } from './fill-application.ts';

const formUrls = { football: footballForm, general: generalForm };

async function load(url: string): Promise<Uint8Array> {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`A file of the application is missing: ${response.status}`);
	}
	return new Uint8Array(await response.arrayBuffer());
}

/**
 * Creates the filled-in application. The entries stay in the browser.
 *
 * @param entries - The entries, without errors.
 * @param today - The current day.
 * @returns The PDF.
 */
export async function createApplicationPdf(entries: Entries, today: string): Promise<Blob> {
	const [form, latin, latinExt, vietnamese] = await Promise.all(
		[formUrls[getFormKind(entries)], latinFont, latinExtFont, vietnameseFont].map(load),
	);
	if (!form || !latin || !latinExt || !vietnamese) {
		throw new Error('A file of the application is missing');
	}

	const bytes = await fillApplication(
		entries,
		{ fonts: { latin, 'latin-ext': latinExt, vietnamese }, form },
		today,
	);
	return new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
}
