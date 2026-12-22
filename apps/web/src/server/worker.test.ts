import { describe, expect, it, vi } from 'vite-plus/test';

import worker from './worker.ts';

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

	it('leaves every other address to the static files', async () => {
		const response = await worker.fetch(new Request('https://example.com/nix'), environment);

		expect(response).toBe(page);
	});
});
