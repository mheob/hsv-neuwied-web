import { deDELocale } from '@sanity/locale-de-de';
import { visionTool } from '@sanity/vision';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';

import { dataset, projectId } from './src/project.ts';
import { schemaTypes } from './src/schema-types.ts';

export default defineConfig({
	dataset,
	name: 'default',
	plugins: [deDELocale(), structureTool(), ...(import.meta.env.DEV ? [visionTool()] : [])],
	projectId,
	schema: { types: schemaTypes },
	title: 'HSV Neuwied',
});
