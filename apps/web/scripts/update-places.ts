/**
 * Updates the places of the postal codes for the application form:
 * `pnpm --filter @hsv-web/web run places:update`
 *
 * GeoNames publishes them under CC BY 4.0, the form names the source. The workflow `update-lists.yml`
 * runs this script every week and opens a pull request when something changed. It needs `unzip`.
 */
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

import { parsePlaces } from '#/application/places.ts';

const fileUrl = 'https://download.geonames.org/export/zip/DE.zip';
/** Fewer postal codes mean that the file has another format. */
const minimumCount = 7500;
const maximumBytes = 50_000_000;

const response = await fetch(fileUrl);
if (!response.ok) {
	throw new Error(`${fileUrl} answered with ${response.status}`);
}

const folder = await mkdtemp(path.join(tmpdir(), 'places-'));
try {
	const archive = path.join(folder, 'DE.zip');
	await writeFile(archive, new Uint8Array(await response.arrayBuffer()));
	const { stdout } = await promisify(execFile)('unzip', ['-p', archive, 'DE.txt'], {
		maxBuffer: maximumBytes,
	});
	const places = parsePlaces(stdout);
	const count = Object.keys(places).length;
	if (count < minimumCount) {
		throw new Error(`Only ${count} postal codes found, the file has another format`);
	}
	await writeFile(
		new URL('../src/assets/application/places.json', import.meta.url),
		`${JSON.stringify(places, undefined, '\t')}\n`,
	);
	console.log(`Saved ${count} postal codes`);
} finally {
	await rm(folder, { recursive: true });
}
