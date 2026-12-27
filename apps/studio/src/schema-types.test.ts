import { createSchema } from 'sanity';
import { describe, expect, it } from 'vite-plus/test';

import { reviewedTypes, schemaTypes } from './schema-types.ts';

const schema = createSchema({ name: 'default', types: schemaTypes });

describe('schema', () => {
	it('compiles without errors or warnings', () => {
		// oxlint-disable-next-line no-underscore-dangle -- the only place the result is kept
		expect(schema._validation).toStrictEqual([]);
	});

	it('offers every content type of the site', () => {
		const documents = schemaTypes.filter(({ type }) => type === 'document').map(({ name }) => name);

		expect(documents).toStrictEqual([
			'department',
			'group',
			'venue',
			'person',
			'ressort',
			'activity',
			'newsArticle',
			'partner',
			'download',
			'page',
			'homePage',
			'offersPage',
			'sectionPage',
			'clubPage',
			'membershipPage',
			'applicationPage',
			'uploadPage',
			'contactPage',
			'notFoundPage',
			'navigation',
			'footer',
		]);
	});

	it('covers every type with photos or topics of the board by the four-eyes step', () => {
		expect(reviewedTypes).toStrictEqual([
			'department',
			'group',
			'venue',
			'person',
			'newsArticle',
			'page',
			'homePage',
			'offersPage',
			'sectionPage',
			'clubPage',
			'membershipPage',
			'applicationPage',
			'uploadPage',
			'contactPage',
		]);
	});
});
