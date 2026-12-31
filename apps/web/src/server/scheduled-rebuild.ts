import { getCalendarYear, getSeason } from '@hsv-web/shared';

export interface RebuildEnvironment {
	/** Secret: the deploy hook of Workers Builds. Never logged, whoever knows it can start builds. */
	REBUILD_DEPLOY_HOOK_URL?: string;
}

// The nightly run comes once in this time.
// oxlint-disable-next-line no-magic-numbers -- a day in milliseconds reads best as a product
const day = 24 * 60 * 60 * 1000;
const timeout = 10_000;

/**
 * Calls the hook. Whatever goes wrong ends in the log, without the URL.
 *
 * @param url - The deploy hook, if the secret is set
 * @param period - The season and year the site is built for
 */
async function startBuild(url: string | undefined, period: string): Promise<void> {
	const failed = `Site not rebuilt for ${period}:`;
	if (url === undefined || url === '') {
		console.error(`${failed} the secret REBUILD_DEPLOY_HOOK_URL is missing`);
		return;
	}

	try {
		const response = await fetch(url, { method: 'POST', signal: AbortSignal.timeout(timeout) });
		if (response.ok) {
			console.info(`Rebuild for ${period} started`);
		} else {
			console.error(`${failed} the deploy hook answered ${response.status}`);
		}
	} catch {
		// The error is left out on purpose: its message can contain the URL.
		console.error(`${failed} the deploy hook could not be reached`);
	}
}

/**
 * Builds the site again when a new season or a new calendar year has begun, because the years on the
 * static pages are computed during the build. Meant for a run once a day: only the first run of a
 * season or year finds another one than a day before. A failure is logged and never thrown, so the
 * rest of the run goes on.
 *
 * @param environment - The settings of the Worker
 * @param date - The time the run was planned for
 */
export async function rebuildWhenYearsChange(
	environment: RebuildEnvironment,
	date: Date,
): Promise<void> {
	const before = new Date(date.getTime() - day);
	const { label, startYear } = getSeason(date);
	const year = getCalendarYear(date);
	if (startYear !== getSeason(before).startYear || year !== getCalendarYear(before)) {
		await startBuild(environment.REBUILD_DEPLOY_HOOK_URL, `season ${label}, year ${year}`);
	}
}
