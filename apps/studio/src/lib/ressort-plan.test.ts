// oxlint-disable no-underscore-dangle -- the references of Sanity documents
import { describe, expect, it } from 'vite-plus/test';

import { planRessorts } from './ressort-plan.ts';

const role = (
	_id: string,
	title: string,
	area = 'board',
): Parameters<typeof planRessorts>[0][number] => ({
	_id,
	area,
	email: `${title.toLowerCase()}@hsv-neuwied.de`,
	sortOrder: 1,
	title: { _type: 'localeString', de: title },
});

const roles = [
	role('role-chair', 'Vorsitz1'),
	role('role-deputy', 'Vorsitz2'),
	role('role-treasurer', 'Kassierer'),
	role('role-assessors', 'Beisitzer'),
	role('role-youth-football', 'Nachwuchs', 'other'),
	role('role-sports-director', 'Sportlich', 'other'),
	role('abc', 'Marketing'),
];

const reference = (_ref: string): { _ref: string; _type: 'reference' } => ({
	_ref,
	_type: 'reference',
});

const of = (name: string, ...ids: string[]): Parameters<typeof planRessorts>[1][number] => ({
	_id: name,
	name,
	roles: ids.map(reference),
});

describe('the move from roles to ressorts', () => {
	const plan = planRessorts(roles, [
		of('Stephan Petry', 'role-chair'),
		of('Stefan Fink', 'role-deputy', 'role-sports-director'),
		of('Alexander Hammes', 'role-treasurer', 'role-youth-football'),
		of('Eugen Abramov', 'role-assessors'),
		of('Stefan Reick', 'role-youth-football', 'abc'),
		{ _id: 'trainer', name: 'Ohne Rolle' },
	]);
	const byPerson = Object.fromEntries(
		plan.persons.map(({ assignments, id }) => [
			id,
			assignments.map(({ activity, note, ressort }) =>
				[ressort._ref, activity._ref, note?.de].filter(Boolean).join(' '),
			),
		]),
	);

	it('turns the chairs, the treasurer and the assessors into ressorts with activities', () => {
		expect(byPerson['Stephan Petry']).toStrictEqual(['ressort-chairmanship activity-lead']);
		expect(byPerson['Eugen Abramov']).toStrictEqual(['ressort-board activity-assessor']);
		expect(plan.ressorts.map(({ _id, area, title }) => [_id, title.de, area])).toStrictEqual([
			['ressort-chairmanship', 'Vorsitz', 'executive'],
			['ressort-finance', 'Finanzen', 'executive'],
			['ressort-board', 'Vorstand', 'board'],
			['ressort-youth-football', 'Nachwuchs', 'other'],
			['ressort-sport', 'Sport', 'other'],
			['ressort-abc', 'Marketing', 'board'],
		]);
	});

	it('leaves out what GROQ answers as `null` for a missing field', () => {
		// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- what the API really sends
		const empty = { email: null, sortOrder: null } as unknown as object;
		const [ressort] = planRessorts([{ ...role('a', 'A'), ...empty }], []).ressorts;

		expect(Object.keys(ressort ?? {})).toStrictEqual(['_id', '_type', 'area', 'title']);
	});

	it('knows who leads, and makes everybody else a member', () => {
		expect(byPerson['Stefan Fink']).toStrictEqual([
			'ressort-chairmanship activity-deputy',
			'ressort-sport activity-lead',
		]);
		expect(byPerson['Alexander Hammes']).toStrictEqual([
			'ressort-finance activity-lead',
			'ressort-youth-football activity-lead C- bis G-Jugend',
		]);
		expect(byPerson['Stefan Reick']).toStrictEqual([
			'ressort-youth-football activity-member',
			'ressort-abc activity-member',
		]);
		expect(byPerson.trainer).toBeUndefined();
	});

	it('creates the four activities', () => {
		expect(plan.activities.map(({ title }) => title.de)).toStrictEqual([
			'Leitung',
			'Stellvertretung',
			'Mitarbeit',
			'Beisitz',
		]);
	});

	it('refuses drafts, they would be lost', () => {
		expect(() => planRessorts([role('drafts.role-chair', 'x')], [])).toThrow('drafts');
		expect(() => planRessorts(roles, [{ _id: 'drafts.a', name: 'A' }])).toThrow('drafts');
	});
});
