/* The associations a former football club can belong to. */

/** Chosen from the start, because most members come from a club nearby. */
export const homeAssociation = 'Rheinland';

/** For a club outside of Germany. */
export const foreignAssociation = 'Verband im Ausland';

/**
 * The 21 regional associations of the DFB, by the short names they are known by. They end up in the
 * application on paper, so do not translate them.
 */
export const associations: readonly string[] = [
	'Baden',
	'Bayern',
	'Berlin',
	'Brandenburg',
	'Bremen',
	'Hamburg',
	'Hessen',
	'Mecklenburg-Vorpommern',
	'Mittelrhein',
	'Niederrhein',
	'Niedersachsen',
	homeAssociation,
	'Saarland',
	'Sachsen',
	'Sachsen-Anhalt',
	'Schleswig-Holstein',
	'Südbaden',
	'Südwest',
	'Thüringen',
	'Westfalen',
	'Württemberg',
	foreignAssociation,
];
