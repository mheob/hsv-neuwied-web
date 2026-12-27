import { at, defineMigration, patch, set } from 'sanity/migrate';

import {
	type OldRole,
	type PersonDocument,
	planAssignments,
} from '../../src/lib/role-assignments.ts';

export default defineMigration({
	async *migrate(_documents, context) {
		const { persons, roles } = await context.client.fetch<{
			persons: PersonDocument[];
			roles: OldRole[];
		}>(
			'{ "persons": *[_type == "person"]{ _id, roles }, "roles": *[_type == "role"] | order(sortOrder){ _id, persons } }',
		);
		for (const { id, roles: assigned } of planAssignments(roles, persons)) {
			yield patch(id, at('roles', set(assigned)));
		}
	},
	title: 'Copy the holders of the roles to the persons',
});
