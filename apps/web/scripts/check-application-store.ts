/**
 * Checks the SharePoint area with the settings from `wrangler.jsonc` and `.dev.vars`: stores an
 * invented application, finds it and deletes it past the recycle bin. Real applications stay.
 * `pnpm --filter @hsv-web/web run applications:test`
 */
import { getPlatformProxy } from 'wrangler';

import { checkStore, type StoreEnvironment } from '#/server/application-store.ts';

const { dispose, env } = await getPlatformProxy<StoreEnvironment>();
try {
	await checkStore(env, new Date());
	console.log('SharePoint stored the test application and deleted it for good');
} finally {
	await dispose();
}
