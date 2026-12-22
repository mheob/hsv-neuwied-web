import { deDELocale } from '@sanity/locale-de-de';
import { visionTool } from '@sanity/vision';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';

import { filterActions, filterNewDocuments } from './src/lib/singletons.ts';
import { dataset, projectId } from './src/project.ts';
import { useReviewAction } from './src/review-action.ts';
import { reviewedTypes, schemaTypes } from './src/schema-types.ts';
import { structure } from './src/structure.ts';

export default defineConfig({
	dataset,
	document: {
		actions: (actions, { schemaType }) => {
			const allowed = filterActions(actions, schemaType);
			return reviewedTypes.includes(schemaType) ? [useReviewAction, ...allowed] : allowed;
		},
		newDocumentOptions: filterNewDocuments,
	},
	name: 'default',
	plugins: [
		deDELocale(),
		structureTool({ structure }),
		...(import.meta.env.DEV ? [visionTool()] : []),
	],
	projectId,
	// Publishing goes through the button only, so nothing passes the four-eyes step on another way
	releases: { enabled: false },
	scheduledDrafts: { enabled: false },
	schema: { types: schemaTypes },
	title: 'HSV Neuwied',
});
