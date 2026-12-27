import { describe, expect, it } from 'vite-plus/test';

import { planAssignments } from './role-assignments.ts';

const holder = (id: string): { _ref: string } => ({ _ref: id });

describe('the copy of the holders to the persons', () => {
	it('gives each person every role that names them', () => {
		const plan = planAssignments(
			[
				{ _id: 'chair', persons: [holder('a')] },
				{ _id: 'youth', persons: [holder('a'), holder('b')] },
				{ _id: 'empty' },
			],
			[{ _id: 'a' }, { _id: 'b', roles: null }],
		);

		expect(plan).toStrictEqual([
			{
				id: 'a',
				roles: [
					{ _key: 'chair', _ref: 'chair', _type: 'reference' },
					{ _key: 'youth', _ref: 'youth', _type: 'reference' },
				],
			},
			{ id: 'b', roles: [{ _key: 'youth', _ref: 'youth', _type: 'reference' }] },
		]);
	});

	it('takes the published roles for a published person and the drafts for a draft', () => {
		const plan = planAssignments(
			[
				{ _id: 'chair', persons: [holder('a')] },
				{ _id: 'drafts.chair', persons: [] },
				{ _id: 'youth', persons: [holder('a')] },
			],
			[{ _id: 'a' }, { _id: 'drafts.a' }],
		);

		expect(plan.map(({ id, roles }) => [id, roles.map(({ _ref }) => _ref)])).toStrictEqual([
			['a', ['chair', 'youth']],
			['drafts.a', ['youth']],
		]);
	});

	it('keeps the roles a person already has', () => {
		const own = { _key: 'k', _ref: 'youth', _type: 'reference' as const };

		const plan = planAssignments(
			[
				{ _id: 'chair', persons: [holder('a')] },
				{ _id: 'youth', persons: [holder('a')] },
			],
			[{ _id: 'a', roles: [own] }],
		);

		expect(plan).toStrictEqual([
			{ id: 'a', roles: [own, { _key: 'chair', _ref: 'chair', _type: 'reference' }] },
		]);
	});

	it('changes nothing when run again', () => {
		const roles = [{ _id: 'chair', persons: [holder('a')] }];
		const [first] = planAssignments(roles, [{ _id: 'a' }]);

		expect(planAssignments(roles, [{ _id: 'a', roles: first.roles }])).toStrictEqual([]);
	});

	it('leaves a published person alone when only a draft of a role names them', () => {
		const plan = planAssignments([{ _id: 'drafts.chair', persons: [holder('a')] }], [{ _id: 'a' }]);

		expect(plan).toStrictEqual([]);
	});
});
