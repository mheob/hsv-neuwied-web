import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { adultEntries } from '#/application/application.samples.ts';

import { sendApplication } from './send-application.ts';

const fetchMock = vi.fn<typeof fetch>();
const pdf = new Blob(['%PDF-1.7']);

describe(sendApplication, () => {
	beforeEach(() => {
		vi.stubGlobal('fetch', fetchMock);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		fetchMock.mockReset();
	});

	it('sends the PDF and the name, but no other entry', async () => {
		fetchMock.mockResolvedValue(Response.json({ result: 'stored' }));

		await expect(sendApplication(pdf, adultEntries)).resolves.toBe(true);

		const [url, init] = fetchMock.mock.calls[0] ?? [];
		const body = init?.body;

		expect(url).toBe('/api/application');
		expect(body instanceof FormData ? [...body.keys()] : []).toStrictEqual([
			'application',
			'firstName',
			'lastName',
		]);
	});

	it('reports a refusal and a missing connection', async () => {
		fetchMock.mockResolvedValueOnce(Response.json({ result: 'failed' }, { status: 502 }));
		fetchMock.mockRejectedValueOnce(new TypeError('offline'));

		await expect(sendApplication(pdf, adultEntries)).resolves.toBe(false);
		await expect(sendApplication(pdf, adultEntries)).resolves.toBe(false);
	});
});
