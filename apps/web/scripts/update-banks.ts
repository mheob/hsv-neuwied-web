/**
 * Updates the names of the banks for the application form:
 * `pnpm --filter @hsv-web/web run banks:update`
 *
 * The Bundesbank publishes a new file every three months. The workflow `update-lists.yml` runs this
 * script every week and opens a pull request when something changed.
 */
import { writeFile } from 'node:fs/promises';

import { parseBankCodes } from '#/application/banks.ts';

const pageUrl =
	'https://www.bundesbank.de/de/aufgaben/unbarer-zahlungsverkehr/serviceangebot/bankleitzahlen/download-bankleitzahlen-602592';
const linkPattern = /href="(?<link>[^"]*\/blz-aktuell-txt-data\.txt)"/u;
/** Fewer banks mean that the file has another format. */
const minimumCount = 1000;

async function load(url: string): Promise<Response> {
	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`${url} answered with ${response.status}`);
	}
	return response;
}

// The address of the file changes with every issue, so it is read from the page.
const page = await load(pageUrl);
const link = linkPattern.exec(await page.text())?.groups?.link;
if (link === undefined) {
	throw new Error(`No link to the file with the bank codes on ${pageUrl}`);
}
const fileUrl = new URL(link, pageUrl);
if (fileUrl.origin !== new URL(pageUrl).origin) {
	throw new Error(`The link leads to another website: ${fileUrl.origin}`);
}

const file = await load(fileUrl.href);
const banks = parseBankCodes(new TextDecoder('windows-1252').decode(await file.arrayBuffer()));
const count = Object.keys(banks).length;
if (count < minimumCount) {
	throw new Error(`Only ${count} banks found, the file has another format`);
}
await writeFile(
	new URL('../src/assets/application/banks.json', import.meta.url),
	`${JSON.stringify(banks, undefined, '\t')}\n`,
);
console.log(`Saved ${count} banks`);
