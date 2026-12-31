import { describe, expect, it, vi } from 'vite-plus/test';

import { deleteExpiredApplications } from './application-store.ts';
import { rebuildWhenYearsChange } from './scheduled-rebuild.ts';
import worker from './worker.ts';

vi.mock(import('./application-store.ts'), async (importOriginal) => ({
	...(await importOriginal()),
	deleteExpiredApplications: vi.fn<typeof deleteExpiredApplications>(),
}));

vi.mock(import('./scheduled-rebuild.ts'), () => ({
	rebuildWhenYearsChange: vi.fn<typeof rebuildWhenYearsChange>(),
}));

const page = new Response('Seite nicht gefunden', { status: 404 });
const environment = { ASSETS: { fetch: vi.fn<() => Promise<Response>>().mockResolvedValue(page) } };

describe('server code', () => {
	it('answers an unknown address of the interface itself', async () => {
		const response = await worker.fetch(new Request('https://example.com/api/x'), environment);

		expect(response.status).toBe(404);
		expect(response.headers.get('cache-control')).toBe('no-store');
		expect(environment.ASSETS.fetch).not.toHaveBeenCalled();
	});

	it('hands messages of the contact forms over', async () => {
		const response = await worker.fetch(
			new Request('https://example.com/api/contact'),
			environment,
		);

		expect(response.status).toBe(405);
	});

	it('hands applications over', async () => {
		const response = await worker.fetch(
			new Request('https://example.com/api/application'),
			environment,
		);

		expect(response.status).toBe(405);
	});

	it('hands applications for a coach over', async () => {
		const response = await worker.fetch(
			new Request('https://example.com/api/application/coach'),
			environment,
		);

		expect(response.status).toBe(405);
	});

	it('deletes expired applications on schedule', async () => {
		const log = vi.spyOn(console, 'info').mockReturnValue();
		vi.mocked(deleteExpiredApplications).mockResolvedValue(3);

		await worker.scheduled({ scheduledTime: Date.parse('2027-07-01T02:17:00Z') }, environment);

		expect(rebuildWhenYearsChange).toHaveBeenCalledExactlyOnceWith(
			environment,
			new Date('2027-07-01T02:17:00Z'),
		);

		expect(deleteExpiredApplications).toHaveBeenCalledExactlyOnceWith(
			environment,
			expect.any(Date),
		);
		expect(log).toHaveBeenCalledWith('Expired applications deleted: 3');
	});

	it('leaves every other address to the static files', async () => {
		const response = await worker.fetch(new Request('https://example.com/nix'), environment);

		expect(response).toBe(page);
	});
});
