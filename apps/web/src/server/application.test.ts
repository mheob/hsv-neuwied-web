import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { storeApplication } from './application-store.ts';
import { type ApplicationEnvironment, handleApplication } from './application.ts';

vi.mock(import('./application-store.ts'), async (importOriginal) => ({
	...(await importOriginal()),
	storeApplication: vi.fn<typeof storeApplication>(),
}));

const limit = vi.fn<NonNullable<ApplicationEnvironment['APPLICATION_LIMITER']>['limit']>();
const environment: ApplicationEnvironment = { APPLICATION_LIMITER: { limit } };

function getForm(changes: Record<string, Blob | string> = {}): FormData {
	const form = new FormData();
	const entries = {
		application: new Blob(['%PDF-1.7 …'], { type: 'application/pdf' }),
		firstName: 'Erika',
		lastName: 'Mustermann',
		...changes,
	};
	for (const [name, value] of Object.entries(entries)) {
		form.set(name, value);
	}
	return form;
}

async function post(
	body: FormData = getForm(),
	headers: Record<string, string> = {},
): Promise<Response> {
	return handleApplication(
		new Request('https://example.com/api/application', {
			body,
			headers: { 'cf-connecting-ip': '192.0.2.1', 'content-length': '1000', ...headers },
			method: 'POST',
		}),
		environment,
	);
}

describe(handleApplication, () => {
	beforeEach(() => {
		limit.mockResolvedValue({ success: true });
	});

	afterEach(() => {
		vi.resetAllMocks();
		vi.restoreAllMocks();
	});

	it('stores the PDF under the name of the member', async () => {
		const response = await post();

		expect(response.status).toBe(200);
		expect(response.headers.get('cache-control')).toBe('no-store');
		await expect(response.json()).resolves.toStrictEqual({ result: 'stored' });
		expect(storeApplication).toHaveBeenCalledExactlyOnceWith(
			environment,
			{ firstName: 'Erika', lastName: 'Mustermann', pdf: expect.any(Blob) },
			expect.any(Date),
		);
	});

	it.each([
		{ application: 'kein PDF' },
		{ application: new Blob(['<html>']) },
		{ firstName: ' ' },
		{ lastName: 'x'.repeat(81) },
	])('refuses the entry %o', async (changes) => {
		const response = await post(getForm(changes));

		expect(response.status).toBe(400);
		expect(storeApplication).not.toHaveBeenCalled();
	});

	it('refuses a file that is too large', async () => {
		const response = await post(getForm(), { 'content-length': '2000001' });

		expect(response.status).toBe(400);
	});

	it('refuses other websites and other methods', async () => {
		const foreign = await post(getForm(), { origin: 'https://example.org' });
		const get = await handleApplication(
			new Request('https://example.com/api/application'),
			environment,
		);

		expect(foreign.status).toBe(403);
		expect(get.status).toBe(405);
		expect(storeApplication).not.toHaveBeenCalled();
	});

	it('slows down who sends many applications', async () => {
		limit.mockResolvedValue({ success: false });

		const response = await post();

		expect(response.status).toBe(429);
		expect(storeApplication).not.toHaveBeenCalled();
	});

	it('logs a failure without the name of the applicant', async () => {
		const log = vi.spyOn(console, 'error').mockReturnValue();
		vi.mocked(storeApplication).mockRejectedValue(new Error('Microsoft 365 storing failed: 503'));

		const response = await post();

		expect(response.status).toBe(502);
		expect(log).toHaveBeenCalledExactlyOnceWith('Microsoft 365 storing failed: 503');
	});
});
