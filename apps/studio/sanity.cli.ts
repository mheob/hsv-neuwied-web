import { defineCliConfig } from 'sanity/cli';

import { dataset, projectId } from './src/project.ts';

export default defineCliConfig({
	api: { dataset, projectId },
	// The Studio on https://hsv-neuwied.sanity.studio
	deployment: { appId: 'i3vjr7bd0mwsm03s13kbvl5z' },
});
