/* Finds the places of a German postal code. The list is part of the website, so no address leaves the
   browser. */

/** The names of the places by postal code. Several names are separated by a `|`. */
export type PlaceNames = Readonly<Record<string, string>>;

const separator = '|';
const columns = { accuracy: 11, name: 2, postalCode: 1, region: 6 } as const;
/** GeoNames gives this region to places, but not to companies. */
const placeRegion = '00';

// „Hamburg Neustadt“ is a part of „Hamburg“, which is enough for an address.
function isPart(name: string, names: readonly string[]): boolean {
	return names.some((other) => name.startsWith(`${other} `));
}

/**
 * Reads the postal codes of GeoNames (a text with tabs). Many codes belong to companies or offices.
 * They have no region, or no place with that code was found on the map, and they are left out.
 *
 * @param text - The content of the file.
 * @returns The names of the places, by postal code.
 */
export function parsePlaces(text: string): PlaceNames {
	const found = new Map<string, { isPlace: boolean; names: Set<string> }>();
	for (const line of text.split(/\r?\n/u)) {
		const cells = line.split('\t');
		const postalCode = cells[columns.postalCode] ?? '';
		const name = (cells[columns.name] ?? '').trim();
		if (/^\d{5}$/u.test(postalCode) && name !== '') {
			const entry = found.get(postalCode) ?? { isPlace: false, names: new Set() };
			const isOnMap = (cells[columns.accuracy] ?? '').trim() !== '';
			const region = cells[columns.region] ?? '';
			entry.isPlace ||= isOnMap || region === placeRegion;
			if (isOnMap || region !== '') {
				entry.names.add(name);
			}
			found.set(postalCode, entry);
		}
	}

	const places: Record<string, string> = {};
	for (const [postalCode, { isPlace, names }] of found) {
		if (isPlace) {
			const all = [...names];
			places[postalCode] = all
				.filter((name) => !isPart(name, all))
				.toSorted((a, b) => a.localeCompare(b, 'de'))
				.join(separator);
		}
	}
	return places;
}

/**
 * Finds the places of a postal code.
 *
 * @param postalCode - What somebody typed.
 * @returns The names. Empty for an unknown or incomplete postal code.
 */
export async function findPlaces(postalCode: string): Promise<readonly string[]> {
	if (!/^\d{5}$/u.test(postalCode)) {
		return [];
	}
	const { default: list } = await import('#/assets/application/places.json');
	const places: PlaceNames = list;

	return places[postalCode]?.split(separator) ?? [];
}
