// oxlint-disable typescript/no-unsafe-type-assertion -- the fakes only have the parts that are read
import type { MigrationContext, NodeMigration } from 'sanity/migrate';
import { describe, expect, it } from 'vite-plus/test';

import copyRolePersons from '../migrations/copy-role-persons/index.ts';
import removeRolePersons from '../migrations/remove-role-persons/index.ts';

const chair = { _id: 'chair', persons: [{ _ref: 'a' }] };
const reference = { _key: 'chair', _ref: 'chair', _type: 'reference' };

async function run(
	migration: unknown,
	persons: object[],
	documents: object[] = [],
): Promise<unknown[]> {
	// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- only these parts are read
	const context = {
		client: { fetch: async () => ({ persons, roles: [chair] }) },
	} as unknown as MigrationContext;
	async function* listDocuments(): AsyncGenerator<object> {
		yield* documents;
	}
	// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- both use a generator
	const { migrate } = migration as { migrate: NodeMigration | CallableFunction };

	const mutations: unknown[] = [];
	for await (const mutation of (migrate as CallableFunction)(listDocuments, context)) {
		mutations.push(mutation);
	}

	return mutations;
}

describe('the migration of the holders', () => {
	it('writes the roles to the persons', async () => {
		await expect(run(copyRolePersons, [{ _id: 'a' }])).resolves.toMatchObject([
			{ id: 'a', patches: [{ op: { type: 'set', value: [reference] }, path: ['roles'] }] },
		]);
	});

	it('removes the old lists only after the copy', async () => {
		await expect(run(removeRolePersons, [{ _id: 'a' }], [chair])).rejects.toThrow(
			'copy-role-persons',
		);

		await expect(
			run(removeRolePersons, [{ _id: 'a', roles: [reference] }], [chair, { _id: 'empty' }]),
		).resolves.toMatchObject([
			{ id: 'chair', patches: [{ op: { type: 'unset' }, path: ['persons'] }] },
		]);
	});
});
