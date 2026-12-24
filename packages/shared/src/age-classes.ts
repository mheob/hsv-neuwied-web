/** Youth age classes of German football, youngest first. */
export const ageClasses = ['G', 'F', 'E', 'D', 'C', 'B', 'A'] as const;

export type AgeClass = (typeof ageClasses)[number];

export interface Season {
	/** Calendar year in which the season begins. */
	startYear: number;
	/** The usual short form, e.g. `2026/27`. */
	label: string;
}

export interface AgeRange {
	/** `null` if there is no upper limit. */
	max: number | null;
	/** `null` if there is no lower limit. */
	min: number | null;
}

export interface BirthYears {
	oldest: number;
	/** `null` for the youngest class, which also takes every younger child. */
	youngest: number | null;
}

/** Seasons begin on 1 July. */
const firstMonthOfSeason = 7;

// The site is built in UTC, so the date has to be read in German time.
const germanDate = new Intl.DateTimeFormat('en-US', {
	month: 'numeric',
	timeZone: 'Europe/Berlin',
	year: 'numeric',
});

function readGermanDate(date: Date): { month: number; year: number } {
	const parts = germanDate.formatToParts(date);
	const read = (type: 'month' | 'year'): number =>
		Number(parts.find((part) => part.type === type)?.value);

	return { month: read('month'), year: read('year') };
}

/** The calendar year in German time. */
export function getCalendarYear(date: Date): number {
	return readGermanDate(date).year;
}

export function getSeason(date: Date): Season {
	const { month, year } = readGermanDate(date);
	const startYear = month >= firstMonthOfSeason ? year : year - 1;
	const endYear = String((startYear + 1) % 100).padStart(2, '0');

	return { label: `${startYear}/${endYear}`, startYear };
}

/** The age the oldest children of a class reach in the calendar year in which the season begins. */
function getHighestAge(ageClass: AgeClass): number {
	// G reaches 6 at most, every class above it is two years older.
	return 6 + ageClasses.indexOf(ageClass) * 2;
}

/**
 * Every age a child of the class can have between 1 July and 30 June. That is more than two years: the
 * oldest have another birthday after the turn of the year, the youngest may not have had theirs yet.
 */
export function getAges(ageClass: AgeClass): AgeRange {
	const highestAge = getHighestAge(ageClass);

	return { max: highestAge + 1, min: ageClass === 'G' ? null : highestAge - 2 };
}

/**
 * The reference date is 1 January (§ 4 Jugendordnung of the Fußballverband Rheinland): a class
 * takes the children who reach its age in the calendar year in which the season begins. Every
 * class spans two years, the G youth has no lower age limit.
 */
export function getBirthYears(ageClass: AgeClass, seasonStartYear: number): BirthYears {
	const oldest = seasonStartYear - getHighestAge(ageClass);

	return { oldest, youngest: ageClass === 'G' ? null : oldest + 1 };
}
