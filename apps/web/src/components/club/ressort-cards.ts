import type { ClubMember, ClubRessort } from '#/components/types.ts';
import type { Locale } from '#/i18n/config.ts';
import { localize } from '#/sanity/localize.ts';

interface Card {
	email: string | undefined;
	name: string;
	note: string | undefined;
	photo: ClubMember['photo'];
	/** The line below the name. */
	role: string;
}

interface Options {
	locale: Locale;
	members: ClubMember[];
	ressort: ClubRessort;
	vacant: string;
}

/** Activities without an order come last. */
const last = Number.MAX_SAFE_INTEGER;

/**
 * Builds the cards of a ressort: one per assignment, the activities in their order and the persons
 * by name within one activity.
 *
 * @param options - What to show.
 * @param options.locale - The language of the page.
 * @param options.members - The persons with their assignments, sorted by name.
 * @param options.ressort - The ressort.
 * @param options.vacant - The note on a ressort nobody holds.
 * @returns The cards, at least one.
 */
export function getRessortCards({ locale, members, ressort, vacant }: Options): Card[] {
	const title = localize(ressort.title, locale) ?? '';
	const holders = members
		.flatMap((person) =>
			(person.assignments ?? [])
				.filter(({ ressortId }) => ressortId === ressort.id)
				.map((assignment) => ({ assignment, person })),
		)
		.toSorted(
			(a, b) =>
				(a.assignment.activity?.sortOrder ?? last) - (b.assignment.activity?.sortOrder ?? last),
		);

	if (holders.length === 0) {
		return [
			{
				email: ressort.email ?? undefined,
				name: title,
				note: undefined,
				photo: null,
				role: vacant,
			},
		];
	}

	return holders.map(({ assignment, person }) => ({
		email: ressort.email ?? person.email ?? undefined,
		name: person.name ?? title,
		note: localize(assignment.note, locale),
		photo: person.photo,
		role: [title, localize(assignment.activity?.title, locale)].filter(Boolean).join(' · '),
	}));
}
