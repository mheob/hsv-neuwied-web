/* The week of the training plan: every training time of every group, by weekday and time. */
import type { Locale } from '#/i18n/config.ts';
import { fillText, useTranslations } from '#/i18n/utils.ts';
import { type Department, getOfferTitle } from '#/offers.ts';
import { getOfferPath } from '#/sanity/links.ts';
import { localize } from '#/sanity/localize.ts';

/** In the order of the week; the club counts Monday as the first day. */
export const weekOrder = [
	'monday',
	'tuesday',
	'wednesday',
	'thursday',
	'friday',
	'saturday',
	'sunday',
] as const;

export type Weekday = (typeof weekOrder)[number];

export interface PlanEntry {
	department: { id: string; title: string };
	href: string;
	id: string;
	note: string | undefined;
	startTime: string;
	time: string;
	title: string;
	venue: string | undefined;
}

export interface PlanDay {
	entries: PlanEntry[];
	label: string;
	weekday: Weekday;
}

export interface TrainingPlan {
	/** Only days with training. */
	days: PlanDay[];
	/** Only departments with training, in the order of the editor. */
	departments: PlanEntry['department'][];
}

function getEntries(
	departments: readonly Department[],
	locale: Locale,
): (PlanEntry & { weekday: string })[] {
	const t = useTranslations(locale);

	return departments.flatMap((department) => {
		const owner = { id: department.id, title: getOfferTitle(department, locale) };

		return department.groups.flatMap((group) =>
			(group.trainingTimes ?? []).flatMap(({ _key, endTime, note, startTime, venue, weekday }) => {
				if (weekday === null || startTime === null || endTime === null) {
					return [];
				}

				return {
					department: owner,
					href: getOfferPath(group.slug, locale),
					id: `${group.id}-${_key}`,
					note: localize(note, locale),
					startTime,
					time: fillText(t('offers.time'), { end: endTime, start: startTime }),
					title: getOfferTitle(group, locale),
					venue: venue?.title ?? undefined,
					weekday,
				};
			}),
		);
	});
}

/**
 * Sorts every training time into the week. Times without a day, start or end are left out, as on the
 * profiles.
 *
 * @param departments - The departments with their groups.
 * @param locale - The locale of the current page.
 * @returns The days in the order of the week and the departments to filter by.
 */
export function getTrainingPlan(departments: readonly Department[], locale: Locale): TrainingPlan {
	const t = useTranslations(locale);
	const entries = getEntries(departments, locale);
	const days = weekOrder.flatMap((weekday) => {
		const ofDay = entries
			.filter((entry) => entry.weekday === weekday)
			// „9:00“ sorts before „17:30“. Entries with the same start keep the order of the editor.
			.toSorted((a, b) => a.startTime.localeCompare(b.startTime, 'de', { numeric: true }));

		return ofDay.length === 0 ? [] : { entries: ofDay, label: t(`weekdays.${weekday}`), weekday };
	});
	const owners = new Map(entries.map(({ department }) => [department.id, department]));

	return { days, departments: [...owners.values()] };
}

/**
 * Tells which day of the week it is where the club is, wherever the visitor is.
 *
 * @param date - The point in time.
 * @returns The weekday as Sanity stores it.
 */
export function getWeekday(date: Date): string {
	return new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', weekday: 'long' })
		.format(date)
		.toLowerCase();
}
