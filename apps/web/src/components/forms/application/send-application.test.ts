import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { adultEntries } from '#/application/application.samples.ts';

import { sendApplication } from './send-application.ts';

const fetchMock = vi.fn<typeof fetch>();
const pdf = new Blob(['%PDF-1.7']);
const { signal } = new AbortController();

describe(sendApplication, () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.stubGlobal('fetch', fetchMock);
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
		fetchMock.mockReset();
	});

	it('sends the PDF and the name, but no other entry', async () => {
		fetchMock.mockResolvedValue(Response.json({ result: 'stored' }));

		await expect(sendApplication(pdf, adultEntries, signal)).resolves.toBe(true);

		const [url, init] = fetchMock.mock.calls[0] ?? [];
		const body = init?.body;

		expect(url).toBe('/api/application');
		expect(body instanceof FormData ? [...body.keys()] : []).toStrictEqual([
			'application',
			'firstName',
			'lastName',
		]);
	});

	it('tries again without a connection and when the server fails', async () => {
		fetchMock.mockRejectedValueOnce(new TypeError('offline'));
		fetchMock.mockResolvedValueOnce(Response.json({ result: 'failed' }, { status: 502 }));
		fetchMock.mockResolvedValueOnce(Response.json({ result: 'stored' }));

		const result = sendApplication(pdf, adultEntries, signal);
		await vi.runAllTimersAsync();

		await expect(result).resolves.toBe(true);
		expect(fetchMock).toHaveBeenCalledTimes(3);
	});

	it('gives up after three tries', async () => {
		fetchMock.mockRejectedValue(new TypeError('offline'));

		const result = sendApplication(pdf, adultEntries, signal);
		await vi.runAllTimersAsync();

		await expect(result).resolves.toBe(false);
		expect(fetchMock).toHaveBeenCalledTimes(3);
	});

	it('does not repeat an application that was refused', async () => {
		fetchMock.mockResolvedValue(Response.json({ result: 'invalid' }, { status: 400 }));

		await expect(sendApplication(pdf, adultEntries, signal)).resolves.toBe(false);
		expect(fetchMock).toHaveBeenCalledOnce();
	});

	it('stops when a corrected application replaces it', async () => {
		fetchMock.mockRejectedValue(new TypeError('offline'));
		const controller = new AbortController();

		const result = sendApplication(pdf, adultEntries, controller.signal);
		controller.abort();
		await vi.runAllTimersAsync();

		await expect(result).resolves.toBe(false);
		expect(fetchMock).toHaveBeenCalledOnce();
	});
});
