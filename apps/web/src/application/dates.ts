/* Dates of the application. They are kept as `2027-01-31`, the value of a date field. */

const datePattern = /^(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})$/u;
const monthsOffered = 12;
const monthsPerYear = 12;

/** The choice to become a member as soon as possible. */
export const entryNow = 'now';

/** The application forms on paper are valid from this month on. */
const firstEntryMonth = '2027-01';

/**
 * Returns the current day in Neuwied.
 *
 * @param now - The point in time.
 * @returns The day, e.g. `2027-01-31`.
 */
export function getToday(now = new Date()): string {
	const parts = new Intl.DateTimeFormat('en', {
		day: '2-digit',
		month: '2-digit',
		timeZone: 'Europe/Berlin',
		year: 'numeric',
	}).formatToParts(now);
	const get = (type: string): string => parts.find((part) => part.type === type)?.value ?? '';

	return `${get('year')}-${get('month')}-${get('day')}`;
}

/**
 * Tells whether a text is a day of the calendar from 1900 on.
 *
 * @param value - The text.
 * @returns `false` for `2027-02-30`, too.
 */
export function isDate(value: string): boolean {
	const time = datePattern.test(value) ? Date.parse(`${value}T00:00:00Z`) : Number.NaN;

	return (
		!Number.isNaN(time) && new Date(time).toISOString().startsWith(value) && value >= '1900-01-01'
	);
}

/**
 * Returns how old somebody is.
 *
 * @param birthDate - The date of birth.
 * @param today - The current day.
 * @returns The age in years.
 */
export function getAge(birthDate: string, today: string): number {
	const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));

	return today.slice(4) < birthDate.slice(4) ? years - 1 : years;
}

/**
 * Lists the months in which a membership can start.
 *
 * @param today - The current day.
 * @returns Twelve months, e.g. `2027-01`.
 */
export function getEntryMonths(today: string): string[] {
	const currentMonth = today.slice(0, 7);
	const [year = 0, month = 1] = (currentMonth < firstEntryMonth ? firstEntryMonth : currentMonth)
		.split('-')
		.map(Number);

	return Array.from({ length: monthsOffered }, (_, index) => {
		const count = month - 1 + index;
		const monthOfYear = (count % monthsPerYear) + 1;
		return `${year + Math.floor(count / monthsPerYear)}-${String(monthOfYear).padStart(2, '0')}`;
	});
}

/**
 * Writes a day or a month the German way.
 *
 * @param value - The day or the month.
 * @returns `31.01.2027` or `01/2027`.
 */
export function formatDate(value: string): string {
	const [year = '', month = '', day] = value.split('-');

	return day === undefined ? `${month}/${year}` : `${day}.${month}.${year}`;
}
