// oxlint-disable no-underscore-dangle -- the references of Sanity documents
import { CaseIcon } from '@sanity/icons/Case';
import { defineField, defineType } from 'sanity';

interface Value {
	activity?: { _ref?: string };
	ressort?: { _ref?: string };
}

/**
 * Checks that a ressort is not assigned twice with the same activity.
 *
 * @param assignments - The assignments of a person.
 * @returns `true` or the message for the editor.
 */
export function validateAssignments(assignments: Value[] | undefined): string | true {
	const complete = (assignments ?? []).flatMap(({ activity, ressort }) =>
		activity?._ref === undefined || ressort?._ref === undefined
			? []
			: [`${ressort._ref} ${activity._ref}`],
	);

	return new Set(complete).size === complete.length
		? true
		: 'Ein Ressort mit derselben Tätigkeit ist doppelt.';
}

/** One task of a person in the club: the ressort, what the person does there and a note. */
export const assignment = defineType({
	fields: [
		defineField({
			name: 'ressort',
			title: 'Ressort',
			to: [{ type: 'ressort' }],
			type: 'reference',
			validation: (rule) => rule.required().error('Das Ressort ist erforderlich.'),
		}),
		defineField({
			name: 'activity',
			title: 'Tätigkeit',
			to: [{ type: 'activity' }],
			type: 'reference',
			validation: (rule) => rule.required().error('Die Tätigkeit ist erforderlich.'),
		}),
		defineField({
			description: 'Steht auf der Website unter der Tätigkeit, z. B. „C- bis G-Jugend“.',
			name: 'note',
			title: 'Notiz',
			type: 'localeString',
		}),
	],
	icon: CaseIcon,
	name: 'assignment',
	preview: {
		prepare: ({
			activity,
			note,
			ressort,
		}: {
			activity?: string;
			note?: string;
			ressort?: string;
		}) => ({
			subtitle: note,
			title: [ressort, activity].filter(Boolean).join(' · ') || 'Unvollständig',
		}),
		select: { activity: 'activity.title.de', note: 'note.de', ressort: 'ressort.title.de' },
	},
	title: 'Zuordnung',
	type: 'object',
});
