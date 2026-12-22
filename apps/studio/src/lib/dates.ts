const dateFormat = new Intl.DateTimeFormat('de-DE', {
	dateStyle: 'medium',
	timeZone: 'Europe/Berlin',
});

/**
 * Writes a stored date the way the lists of the Studio show it.
 *
 * @param value - The date or the point in time in ISO format.
 * @returns The German date, e.g. „22.12.2026“, or `undefined` without a valid date.
 */
export function formatDate(value: string | undefined): string | undefined {
	const date = new Date(value ?? '');

	return Number.isNaN(date.getTime()) ? undefined : dateFormat.format(date);
}
