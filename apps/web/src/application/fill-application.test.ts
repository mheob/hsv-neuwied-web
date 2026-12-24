import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

import { create } from '@cantoo/fontkit';
import { PDFDocument } from '@cantoo/pdf-lib';
import { beforeAll, describe, expect, it } from 'vite-plus/test';

import { adultEntries, childEntries, sampleToday } from './application.samples.ts';
import type { Entries } from './entries.ts';
import { type ApplicationFiles, fillApplication, getFormKind } from './fill-application.ts';
import { type FontName, getFontName } from './letters.ts';

const { resolve } = createRequire(import.meta.url);

let fonts: ApplicationFiles['fonts'];
let forms: Record<'football' | 'general', Uint8Array>;

async function loadFont(name: FontName): Promise<Uint8Array> {
	return readFile(resolve(`@fontsource/barlow/files/barlow-${name}-500-normal.woff`));
}

async function loadForm(name: string): Promise<Uint8Array> {
	return readFile(new URL(`../assets/application/${name}.pdf`, import.meta.url));
}

beforeAll(async () => {
	fonts = {
		latin: await loadFont('latin'),
		'latin-ext': await loadFont('latin-ext'),
		vietnamese: await loadFont('vietnamese'),
	};
	forms = { football: await loadForm('football'), general: await loadForm('general') };
});

async function fill(entries: Entries): Promise<Uint8Array> {
	return fillApplication(entries, { fonts, form: forms[getFormKind(entries)] }, sampleToday);
}

describe(fillApplication, () => {
	it.each([
		['general', adultEntries, 6],
		['general', { ...adultEntries, discountVoucher: 'on', entryMonth: 'now' }, 6],
		['football', childEntries, 7],
	] as const)('fills in the form „%s“', async (_, entries, pageCount) => {
		const pdf = await PDFDocument.load(await fill(entries));

		expect(pdf.getPageCount()).toBe(pageCount);
	});

	it('refuses a form with other pages than the positions were made for', async () => {
		await expect(
			fillApplication(adultEntries, { fonts, form: forms.football }, sampleToday),
		).rejects.toThrow('needs 6 pages');
	});

	it('names no entry in an error', async () => {
		await expect(fill({ ...adultEntries, firstName: 'Олена' })).rejects.toThrow(
			'The application contains a character that the font does not know',
		);
	});
});

describe(getFontName, () => {
	it('only names a file that really holds the letter', () => {
		const missing: string[] = [];
		const characterSets = new Map(
			Object.entries(fonts).map(([name, bytes]) => {
				const font = create(bytes);
				return [name, new Set('characterSet' in font ? font.characterSet : [])];
			}),
		);
		for (let code = 0x20; code < 0x2100; code += 1) {
			const name = getFontName(String.fromCodePoint(code));
			if (name !== undefined && characterSets.get(name)?.has(code) !== true) {
				missing.push(code.toString(16));
			}
		}

		expect(missing).toStrictEqual([]);
	});
});
