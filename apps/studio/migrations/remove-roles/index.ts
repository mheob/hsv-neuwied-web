// oxlint-disable no-underscore-dangle -- the ids of Sanity documents
import { at, defineMigration, del, patch, unset } from 'sanity/migrate';

interface Person {
	_id: string;
	assignments?: unknown[] | null;
	roles?: unknown[] | null;
}

/** Run it only after the website reads the ressorts. */
export default defineMigration({
	documentTypes: ['role'],
	async *migrate(documents, context) {
		const { persons } = await context.client.fetch<{ persons: Person[] }>(
			'{ "persons": *[_type == "person"]{ _id, assignments, roles } }',
		);
		const holders = persons.filter(({ roles }) => (roles?.length ?? 0) > 0);
		if (holders.some(({ assignments }) => (assignments?.length ?? 0) === 0)) {
			throw new Error('Run the migration create-ressorts first.');
		}
		// The references go first, Sanity keeps a document that is still referenced
		for (const { _id } of persons.filter(({ roles }) => roles !== undefined && roles !== null)) {
			yield patch(_id, at('roles', unset()));
		}
		for await (const document of documents()) {
			yield del(document._id);
		}
	},
	title: 'Remove the old roles',
});
