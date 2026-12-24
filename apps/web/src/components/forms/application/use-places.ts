import { useEffect, useState } from 'react';

import { findPlaces } from '#/application/places.ts';

const none: readonly string[] = [];

/**
 * Finds the places while somebody types a postal code.
 *
 * @param postalCode - The postal code as typed.
 * @returns The names of the places. Empty as long as they are unknown.
 */
export function usePlaces(postalCode: string): readonly string[] {
	const [found, setFound] = useState<{ places: readonly string[]; postalCode: string }>();

	useEffect(() => {
		let isCurrent = true;
		async function find(): Promise<void> {
			try {
				const places = await findPlaces(postalCode);
				if (isCurrent) {
					setFound({ places, postalCode });
				}
			} catch {
				// Without the list the visitor types the place.
			}
		}
		void find();

		return () => {
			isCurrent = false;
		};
	}, [postalCode]);

	return found?.postalCode === postalCode ? found.places : none;
}
