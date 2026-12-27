import { describe, expect, it, vi } from 'vite-plus/test';

import { activity } from './documents/activity.ts';
import { newsArticle } from './documents/news-article.ts';
import { person } from './documents/person.ts';
import { ressort } from './documents/ressort.ts';
import { assignment, validateAssignments } from './objects/assignment.ts';

const getField = (fields: { name: string }[], name: string): { name: string } | undefined =>
	fields.find((field) => field.name === name);

describe('the assignments of a person', () => {
	it('name a ressort, an activity and a note', () => {
		expect(getField(person.fields, 'assignments')).toMatchObject({
			of: [{ type: 'assignment' }],
			title: 'Zuordnungen',
			type: 'array',
		});
		expect(getField(assignment.fields, 'ressort')).toMatchObject({ to: [{ type: 'ressort' }] });
		expect(getField(assignment.fields, 'activity')).toMatchObject({ to: [{ type: 'activity' }] });
		expect(getField(assignment.fields, 'note')).toMatchObject({ type: 'localeString' });
	});

	it('require the ressort and the activity', () => {
		for (const name of ['ressort', 'activity']) {
			const field = assignment.fields.find((entry) => entry.name === name);
			const required = vi.fn(() => ({ error: () => 'required' }));
			// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- only the required rule is called
			(field as unknown as { validation: (rule: unknown) => unknown }).validation({ required });

			expect(required).toHaveBeenCalledOnce();
		}
	});

	it('do not repeat a ressort with the same activity', () => {
		const lead = { activity: { _ref: 'lead' }, ressort: { _ref: 'finance' } };
		const member = { activity: { _ref: 'member' }, ressort: { _ref: 'finance' } };

		expect(validateAssignments(undefined)).toBe(true);
		expect(validateAssignments([lead, member, {}, {}])).toBe(true);
		expect(validateAssignments([lead, lead])).toContain('doppelt');
	});

	it('show ressort and activity in the list of the person', () => {
		expect(
			assignment.preview.prepare({ activity: 'Leitung', note: 'bis G', ressort: 'Finanzen' }),
		).toStrictEqual({ subtitle: 'bis G', title: 'Finanzen · Leitung' });
		expect(assignment.preview.prepare({})).toStrictEqual({
			subtitle: undefined,
			title: 'Unvollständig',
		});
	});
});

describe('the ressorts', () => {
	it('can belong to the executive board', () => {
		expect(getField(ressort.fields, 'area')).toMatchObject({
			options: {
				list: [
					{ title: 'Geschäftsführender Vorstand', value: 'executive' },
					{ title: 'Vorstand', value: 'board' },
					{ title: 'Weitere Aufgabe', value: 'other' },
				],
			},
		});
	});

	it('only show their holders, they store none', () => {
		expect(getField(ressort.fields, 'holders')).toMatchObject({ readOnly: true });
		expect(ressort.preview.prepare({ area: 'executive', title: 'Vorsitz' })).toStrictEqual({
			subtitle: 'Geschäftsführender Vorstand',
			title: 'Vorsitz',
		});
		expect(ressort.preview.prepare({})).toMatchObject({ subtitle: 'Weitere Aufgabe' });
	});
});

describe('activities and authors', () => {
	it('keeps the activities in an order of their own', () => {
		expect(activity.fields.map(({ name }) => name)).toStrictEqual(['title', 'sortOrder']);
	});

	it('lets a news article name a person who writes news', () => {
		expect(getField(person.fields, 'isAuthor')).toMatchObject({ title: 'Schreibt Meldungen' });
		expect(getField(newsArticle.fields, 'author')).toMatchObject({
			options: { filter: 'isAuthor == true' },
			to: [{ type: 'person' }],
			type: 'reference',
		});
	});
});
