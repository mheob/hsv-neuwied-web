import type { DocumentActionComponent, TemplateItem } from 'sanity';
import { describe, expect, it } from 'vite-plus/test';

import { documentTypes } from '../schema-types.ts';
import {
	filterActions,
	filterNewDocuments,
	frameSingletons,
	pageSingletons,
} from './singletons.ts';

function defineAction(action?: DocumentActionComponent['action']): DocumentActionComponent {
	return Object.assign(() => null, { action });
}

describe('documents that exist exactly once', () => {
	it('all have a type of the schema', () => {
		const types = new Set<string>(documentTypes.map(({ name }) => name));
		const unknown = [...pageSingletons, ...frameSingletons].filter(({ type }) => !types.has(type));

		expect(unknown).toStrictEqual([]);
	});

	it('cannot be deleted, unpublished or copied', () => {
		const custom = defineAction();
		const publish = defineAction('publish');
		const actions = [
			custom,
			publish,
			defineAction('delete'),
			defineAction('duplicate'),
			defineAction('unpublish'),
		];

		expect(filterActions(actions, 'sectionPage')).toStrictEqual([custom, publish]);
		expect(filterActions(actions, 'page')).toStrictEqual(actions);
	});

	it('are not offered as new documents', () => {
		const options = ['page', 'homePage', 'sectionPage', 'footer', 'group'].map((templateId) => ({
			templateId,
		}));

		expect(filterNewDocuments(options)).toStrictEqual([
			{ templateId: 'page' },
			{ templateId: 'group' },
		]);
	});
});

describe('tags and folders of the media library', () => {
	it('are not offered in a „Neu erstellen“ menu', () => {
		const options = [
			{ templateId: 'media.folder' },
			{ templateId: 'media.tag' },
			{ templateId: 'page' },
		] as TemplateItem[];

		expect(filterNewDocuments(options)).toStrictEqual([{ templateId: 'page' }]);
	});
});
