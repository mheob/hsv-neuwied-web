import { dataset, projectId } from '@hsv-web/shared';
import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
	api: { dataset, projectId },
	// The Studio on https://hsv-neuwied.sanity.studio
	deployment: { appId: 'i3vjr7bd0mwsm03s13kbvl5z' },
	// The types of the queries of the website, see the script `typegen`
	typegen: {
		generates: '../web/src/sanity/types.generated.ts',
		overloadClientMethods: true,
		path: '../web/src/sanity/queries.ts',
		schema: '.sanity/schema.json',
	},
});
