import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { sendForm } from './send-form.ts';

const fetchMock = vi.fn<typeof fetch>();
// The tests run without a browser, `FormData` of Node takes no form.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- only the address is read
const form = { action: 'https://example.com/api/contact' } as HTMLFormElement;

describe(sendForm, () => {
	beforeEach(() => {
		vi.stubGlobal('fetch', fetchMock);
		vi.stubGlobal('FormData', vi.fn<() => void>());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		fetchMock.mockReset();
	});

	it('asks for an answer in JSON', async () => {
		fetchMock.mockResolvedValue(Response.json({ result: 'sent' }));

		await expect(sendForm(form)).resolves.toBe(true);
		expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
			form.action,
			expect.objectContaining({ headers: { accept: 'application/json' }, method: 'POST' }),
		);
	});

	it('reports a refused message and a missing connection', async () => {
		fetchMock.mockResolvedValueOnce(Response.json({ result: 'failed' }, { status: 502 }));
		fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

		await expect(sendForm(form)).resolves.toBe(false);
		await expect(sendForm(form)).resolves.toBe(false);
	});
});
