import { useEffect, useState } from 'react';

import { findBank } from '#/application/banks.ts';

/**
 * Finds the bank while somebody types an IBAN.
 *
 * @param iban - The IBAN as typed.
 * @returns The name of the bank, or `undefined` as long as it is unknown.
 */
export function useBank(iban: string): string | undefined {
	const [found, setFound] = useState<{ iban: string; name: string | undefined }>();

	useEffect(() => {
		let isCurrent = true;
		async function find(): Promise<void> {
			try {
				const name = await findBank(iban);
				if (isCurrent) {
					setFound({ iban, name });
				}
			} catch {
				// Without the list the visitor types the name.
			}
		}
		void find();

		return () => {
			isCurrent = false;
		};
	}, [iban]);

	return found?.iban === iban ? found.name : undefined;
}
