import { at, createIfNotExists, defineMigration, patch, setIfMissing } from 'sanity/migrate';

import { type OldPerson, type OldRole, planRessorts } from '../../src/lib/ressort-plan.ts';

/** Only adds content, so the old website keeps working. */
export default defineMigration({
	async *migrate(_documents, context) {
		const { persons, roles } = await context.client.fetch<{
			persons: OldPerson[];
			roles: OldRole[];
		}>(
			'{ "persons": *[_type == "person"]{ _id, name, roles }, "roles": *[_type == "role"] | order(coalesce(sortOrder, 1000), title.de){ _id, area, description, email, sortOrder, title } }',
		);
		const plan = planRessorts(roles, persons);
		for (const document of [...plan.activities, ...plan.ressorts]) {
			yield createIfNotExists(document);
		}
		for (const { assignments, id } of plan.persons) {
			yield patch(id, at('assignments', setIfMissing(assignments)));
		}
		yield patch(
			'clubPage',
			at(
				'labels.executive',
				setIfMissing({ _type: 'localeString', de: 'Geschäftsführender Vorstand' }),
			),
		);
	},
	title: 'Create the ressorts and activities from the roles',
});
