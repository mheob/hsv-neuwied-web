import { describe, expect, it } from 'vite-plus/test';

import { getRoleHolders } from './role-holders.ts';

describe('the holders of a role', () => {
	it('lists the persons who have the role, sorted by name', () => {
		const holders = getRoleHolders([
			{ _id: 'b', holds: true, name: 'Berta' },
			{ _id: 'c', holds: false, name: 'Clara' },
			{ _id: 'a', holds: true, name: 'Anton' },
		]);

		expect(holders).toStrictEqual([
			{ id: 'a', name: 'Anton', state: 'published' },
			{ id: 'b', name: 'Berta', state: 'published' },
		]);
	});

	it('marks an assignment that only exists in a draft', () => {
		const holders = getRoleHolders([
			{ _id: 'a', holds: false, name: 'Anton' },
			{ _id: 'drafts.a', holds: true, name: 'Anton' },
			{ _id: 'drafts.n', holds: true, name: null },
		]);

		expect(holders).toStrictEqual([
			{ id: 'a', name: 'Anton', state: 'added' },
			{ id: 'n', name: 'Ohne Namen', state: 'added' },
		]);
	});

	it('marks an assignment that the draft takes back', () => {
		const holders = getRoleHolders([
			{ _id: 'drafts.a', holds: false, name: 'Anton' },
			{ _id: 'a', holds: true, name: 'Anton' },
		]);

		expect(holders).toStrictEqual([{ id: 'a', name: 'Anton', state: 'removed' }]);
	});
});
