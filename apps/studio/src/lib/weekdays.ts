export const weekdays = [
	{ title: 'Montag', value: 'monday' },
	{ title: 'Dienstag', value: 'tuesday' },
	{ title: 'Mittwoch', value: 'wednesday' },
	{ title: 'Donnerstag', value: 'thursday' },
	{ title: 'Freitag', value: 'friday' },
	{ title: 'Samstag', value: 'saturday' },
	{ title: 'Sonntag', value: 'sunday' },
];

/**
 * Builds the line of a training time in the lists of the Studio.
 *
 * @param training - The parts that are filled in so far.
 * @param training.endTime - The end.
 * @param training.startTime - The start.
 * @param training.weekday - The stored weekday.
 * @returns The line, e.g. „Dienstag, 17:30–19:00 Uhr“.
 */
export function formatTraining({
	endTime = '?',
	startTime = '?',
	weekday,
}: {
	endTime?: string;
	startTime?: string;
	weekday?: string;
}): string {
	const day = weekdays.find(({ value }) => value === weekday)?.title ?? 'Kein Wochentag';

	return `${day}, ${startTime}–${endTime} Uhr`;
}
