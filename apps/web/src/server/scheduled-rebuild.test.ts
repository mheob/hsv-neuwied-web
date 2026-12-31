import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { rebuildWhenYearsChange } from './scheduled-rebuild.ts';

const url = 'https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/secret-id';
const environment = { REBUILD_DEPLOY_HOOK_URL: url };
/** The nightly run of 1 July 2027, 04:17 in Germany. */
const seasonDay = new Date('2027-07-01T02:17:00Z');

const send = vi.fn<typeof fetch>();

describe(rebuildWhenYearsChange, () => {
	beforeEach(() => {
		send.mockReset().mockResolvedValue(new Response('{}'));
		vi.stubGlobal('fetch', send);
		vi.spyOn(console, 'info').mockReturnValue();
		vi.spyOn(console, 'error').mockReturnValue();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it.each([
		['2027-07-01T02:17:00Z', 'season 2027/28, year 2027'],
		['2027-01-01T02:17:00Z', 'season 2026/27, year 2027'],
	])('calls the deploy hook once on %s', async (date, period) => {
		await rebuildWhenYearsChange(environment, new Date(date));

		expect(send).toHaveBeenCalledExactlyOnceWith(url, expect.objectContaining({ method: 'POST' }));
		expect(console.info).toHaveBeenCalledWith(`Rebuild for ${period} started`);
	});

	it.each([
		'2027-06-30T02:17:00Z',
		'2027-07-02T02:17:00Z',
		'2026-12-31T02:17:00Z',
		'2027-01-02T02:17:00Z',
		'2028-06-30T02:17:00Z',
	])('does nothing on %s', async (date) => {
		await rebuildWhenYearsChange({}, new Date(date));
		await rebuildWhenYearsChange(environment, new Date(date));

		expect(send).not.toHaveBeenCalled();
		expect(console.error).not.toHaveBeenCalled();
	});

	it('logs a missing secret', async () => {
		await rebuildWhenYearsChange({}, seasonDay);

		expect(send).not.toHaveBeenCalled();
		expect(console.error).toHaveBeenCalledExactlyOnceWith(
			'Site not rebuilt for season 2027/28, year 2027: the secret REBUILD_DEPLOY_HOOK_URL is missing',
		);
	});

	it('logs a refused request without the URL', async () => {
		send.mockResolvedValue(new Response(null, { status: 404 }));

		await rebuildWhenYearsChange(environment, seasonDay);

		expect(console.error).toHaveBeenCalledExactlyOnceWith(
			'Site not rebuilt for season 2027/28, year 2027: the deploy hook answered 404',
		);
	});

	it('logs a failed request without the URL', async () => {
		send.mockRejectedValue(new TypeError(`Invalid URL: ${url}`));

		await expect(rebuildWhenYearsChange(environment, seasonDay)).resolves.toBeUndefined();

		expect(console.error).toHaveBeenCalledExactlyOnceWith(
			'Site not rebuilt for season 2027/28, year 2027: the deploy hook could not be reached',
		);
	});
});
