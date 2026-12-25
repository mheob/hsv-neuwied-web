/* The teams and groups an application can be sent to. Kept free of code for the build, because the form
   uses it in the browser. */
import type { OfferYears } from '#/finder.ts';

import type { Department, Entries } from './entries.ts';

/** A team or group whose coach prints the application. */
export interface CoachOption {
	/** `undefined` when the form does not know the department. */
	department: Department | undefined;
	/** Tells the server where the application goes. */
	id: string;
	label: string;
	/** The birth years the team or group is open to. */
	years: OfferYears;
}

/**
 * Finds the teams and groups of the department somebody applies for.
 *
 * @param options - All teams and groups.
 * @param entries - The entries of the form.
 * @returns The teams and groups, or all of them when the department has none.
 */
export function getCoachChoices(options: readonly CoachOption[], entries: Entries): CoachOption[] {
	const matching = options.filter(({ department }) => department === entries.department);

	return matching.length > 0 ? matching : [...options];
}

/**
 * Finds the team or group that somebody most likely belongs to. A youth team goes before the others,
 * because its age class is exact.
 *
 * @param choices - The teams and groups to choose from.
 * @param entries - The entries of the form.
 * @returns The id, or `undefined` when several fit or none does.
 */
export function suggestCoach(
	choices: readonly CoachOption[],
	{ birthDate = '', department, status }: Entries,
): string | undefined {
	const birthYear = Number(birthDate.slice(0, 4));
	if (status !== 'active' || birthYear === 0) {
		return undefined;
	}

	const fitting = choices.filter(
		({ department: own, years: { oldest, youngest } }) =>
			own === department &&
			birthYear >= (oldest ?? Number.NEGATIVE_INFINITY) &&
			birthYear <= (youngest ?? Number.POSITIVE_INFINITY),
	);
	const teams = fitting.filter(({ years }) => years.teamYoungest !== undefined);
	const [first, second] = teams.length > 0 ? teams : fitting;

	return second === undefined ? first?.id : undefined;
}
