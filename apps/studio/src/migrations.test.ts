// oxlint-disable typescript/no-unsafe-type-assertion -- the fakes only have the parts that are read
import type { MigrationContext, NodeMigration } from 'sanity/migrate';
import { describe, expect, it } from 'vite-plus/test';

import createRessorts from '../migrations/create-ressorts/index.ts';
import removeRoles from '../migrations/remove-roles/index.ts';

const reference = { _key: 'role-chair', _ref: 'role-chair', _type: 'reference' };
const chair = { _id: 'role-chair', area: 'board', title: { de: '1. Vorsitzender' } };

async function run(
	migration: unknown,
	result: object,
	documents: object[] = [],
): Promise<unknown[]> {
	const context = { client: { fetch: async () => result } } as unknown as MigrationContext;
	async function* listDocuments(): AsyncGenerator<object> {
		yield* documents;
	}
	const { migrate } = migration as { migrate: NodeMigration | CallableFunction };

	const mutations: unknown[] = [];
	for await (const mutation of (migrate as CallableFunction)(listDocuments, context)) {
		mutations.push(mutation);
	}

	return mutations;
}

describe('the migration to ressorts', () => {
	it('creates the new documents, then fills the persons and the heading', async () => {
		const mutations = await run(createRessorts, {
			persons: [{ _id: 'a', name: 'Anton', roles: [reference] }],
			roles: [chair],
		});

		expect(mutations).toMatchObject([
			{ document: { _id: 'activity-lead' }, type: 'createIfNotExists' },
			{ document: { _id: 'activity-deputy' } },
			{ document: { _id: 'activity-member' } },
			{ document: { _id: 'activity-assessor' } },
			{ document: { _id: 'ressort-chairmanship', _type: 'ressort' } },
			{ id: 'a', patches: [{ op: { type: 'setIfMissing' }, path: ['assignments'] }] },
			{ id: 'clubPage', patches: [{ path: ['labels', 'executive'] }] },
		]);
	});

	it('removes the roles and their references only after that', async () => {
		const persons = [{ _id: 'a', roles: [reference] }];
		await expect(run(removeRoles, { persons }, [chair])).rejects.toThrow('create-ressorts');

		await expect(
			run(removeRoles, { persons: [{ _id: 'a', assignments: [{}], roles: [reference] }] }, [chair]),
		).resolves.toMatchObject([
			{ id: 'a', patches: [{ op: { type: 'unset' }, path: ['roles'] }] },
			{ id: 'role-chair', type: 'delete' },
		]);
	});
});
