// oxlint-disable typescript/no-unsafe-type-assertion -- the fake only has the parts that are used
import type { StructureBuilder, StructureResolverContext } from 'sanity/structure';
import { describe, expect, it } from 'vite-plus/test';

import { structure } from './structure.ts';

interface Node {
	child?: Node;
	items?: Node[];
	title?: string;
	[key: string]: unknown;
}

/** Records every call of the builder as a plain object. */
function builder(node: Record<string, unknown> = {}): unknown {
	return new Proxy(node, {
		get: (target, key: string) => {
			if (key in target) {
				return target[key];
			}
			// The structure returns a builder, which must not look like a promise
			return key === 'then' ? undefined : (value: unknown) => builder({ ...target, [key]: value });
		},
	});
}

const S = {
	divider: () => ({ title: '-' }),
	document: () => builder(),
	documentList: () => builder(),
	documentTypeListItem: (type: string) => builder({ type }),
	list: () => builder(),
	listItem: () => builder(),
} as unknown as StructureBuilder;

const root = structure(S, {} as StructureResolverContext) as Node;

describe('the content list of the Studio', () => {
	it('keeps the ressorts on the top level', () => {
		expect(root.items).toContainEqual(expect.objectContaining({ type: 'ressort' }));
	});

	it('groups the persons, the authors and the activities', () => {
		const people = root.items?.find(({ title }) => title === 'Personen');

		expect(people?.child?.items?.map(({ title }) => title)).toStrictEqual([
			'Ansprechpersonen',
			'Autoren',
			'Tätigkeiten',
		]);
		expect(people?.child?.items?.[1]?.child).toMatchObject({
			filter: '_type == "person" && isAuthor == true',
		});
	});
});
