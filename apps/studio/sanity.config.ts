import { dataset, projectId } from '@hsv-web/shared';
import { deDELocale } from '@sanity/locale-de-de';
import { visionTool } from '@sanity/vision';
import { defineConfig, type AssetSource } from 'sanity';
import { media } from 'sanity-plugin-media';
import { structureTool } from 'sanity/structure';

import { filterActions, filterNewDocuments } from './src/lib/singletons.ts';
import { useReviewAction } from './src/review-action.ts';
import { reviewedTypes, schemaTypes } from './src/schema-types.ts';
import { structure } from './src/structure.ts';

// Images and files come from the media library only, so that each is found and reused there
const withoutDefaultSource = (sources: AssetSource[]) =>
	sources.filter(({ name }) => name !== 'sanity-default');

export default defineConfig({
	dataset,
	document: {
		actions: (actions, { schemaType }) => {
			const allowed = filterActions(actions, schemaType);
			return reviewedTypes.includes(schemaType) ? [useReviewAction, ...allowed] : allowed;
		},
		newDocumentOptions: filterNewDocuments,
	},
	form: {
		file: { assetSources: withoutDefaultSource },
		image: { assetSources: withoutDefaultSource },
	},
	name: 'default',
	plugins: [
		deDELocale(),
		structureTool({ structure }),
		media(),
		...(import.meta.env.DEV ? [visionTool()] : []),
	],
	projectId,
	// Publishing goes through the button only, so nothing passes the four-eyes step on another way
	releases: { enabled: false },
	scheduledDrafts: { enabled: false },
	schema: { types: schemaTypes },
	title: 'HSV Neuwied',
});
