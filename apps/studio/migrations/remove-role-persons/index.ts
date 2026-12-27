import { at, defineMigration, patch, unset } from 'sanity/migrate';

import {
	type OldRole,
	type PersonDocument,
	planAssignments,
} from '../../src/lib/role-assignments.ts';

/** Run it only after the website reads the roles from the persons. */
export default defineMigration({
	documentTypes: ['role'],
	async *migrate(documents, context) {
		const { persons, roles } = await context.client.fetch<{
			persons: PersonDocument[];
			roles: OldRole[];
		}>(
			'{ "persons": *[_type == "person"]{ _id, roles }, "roles": *[_type == "role"]{ _id, persons } }',
		);
		if (planAssignments(roles, persons).length > 0) {
			throw new Error('Run the migration copy-role-persons first.');
		}
		for await (const document of documents()) {
			if (document.persons !== undefined) {
				// oxlint-disable-next-line no-underscore-dangle -- the id of a Sanity document
				yield patch(document._id, at('persons', unset()));
			}
		}
	},
	title: 'Remove the old holders from the roles',
});
