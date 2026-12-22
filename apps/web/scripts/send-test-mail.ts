/**
 * Sends a test mail with the settings from `wrangler.jsonc` and `.dev.vars`:
 * `pnpm --filter @hsv-web/web run mail:test name@hsv-neuwied.de`
 */
import { getPlatformProxy } from 'wrangler';

import { type MailEnvironment, sendMail } from '../src/server/mail.ts';

const to = process.argv[2];
if (to === undefined) {
	throw new Error('Name the club address that gets the test mail');
}

const { dispose, env } = await getPlatformProxy<MailEnvironment>();
try {
	await sendMail(env, {
		subject: 'Test der HSV-Website',
		text: 'Diese Mail prüft den Versand der Website über Microsoft 365.',
		to,
	});
	console.log(`Microsoft 365 accepted the mail to ${to}`);
} finally {
	await dispose();
}
