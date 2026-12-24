import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { storeApplication } from './application-store.ts';
import { type ApplicationEnvironment, handleApplication } from './application.ts';
import { sendMail } from './mail.ts';

vi.mock(import('./application-store.ts'), async (importOriginal) => ({
	...(await importOriginal()),
	storeApplication: vi.fn<typeof storeApplication>(),
}));

vi.mock(import('./mail.ts'), () => ({ sendMail: vi.fn<typeof sendMail>() }));

const limit = vi.fn<NonNullable<ApplicationEnvironment['APPLICATION_LIMITER']>['limit']>();
const environment: ApplicationEnvironment = {
	APPLICATION_LIMITER: { limit },
	APPLICATION_RECIPIENT: 'verwaltung@hsv-neuwied.de',
};
const libraryUrl = 'https://example.sharepoint.com/sites/x/Dokumente';
const jpeg = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])]);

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
		vi.mocked(storeApplication).mockResolvedValue({ folderId: 'folder', libraryUrl });
	});

	afterEach(() => {
		vi.resetAllMocks();
		vi.restoreAllMocks();
	});

	it('stores the application under the name of the member', async () => {
		const response = await post();

		expect(response.status).toBe(200);
		expect(response.headers.get('cache-control')).toBe('no-store');
		await expect(response.json()).resolves.toStrictEqual({ result: 'stored' });
		expect(storeApplication).toHaveBeenCalledExactlyOnceWith(
			environment,
			{
				files: [{ content: expect.any(Blob), type: 'application/pdf' }],
				firstName: 'Erika',
				lastName: 'Mustermann',
				photo: undefined,
			},
			expect.any(Date),
		);
	});

	it('stores photos of the pages and the passport photo', async () => {
		const form = getForm({ application: jpeg, photo: jpeg });
		form.append('application', jpeg);

		const response = await post(form);
		const { files, photo } = vi.mocked(storeApplication).mock.calls[0]?.[1] ?? {};

		expect(response.status).toBe(200);
		expect(files?.map(({ type }) => type)).toStrictEqual(['image/jpeg', 'image/jpeg']);
		expect(photo?.type).toBe('image/jpeg');
	});

	it('tells the administration without the name of the member', async () => {
		await post(getForm({ photo: jpeg }));

		const mail = vi.mocked(sendMail).mock.calls[0]?.[1];

		expect(mail?.to).toBe('verwaltung@hsv-neuwied.de');
		expect(mail?.text).toContain(`Ablage: ${libraryUrl}`);
		expect(mail?.text).toContain('Passbild: ja');
		expect(JSON.stringify(mail)).not.toMatch(/Erika|Mustermann/u);
	});

	it('counts as stored when only the mail fails', async () => {
		const log = vi.spyOn(console, 'error').mockReturnValue();
		vi.mocked(sendMail).mockRejectedValue(new Error('Microsoft 365 sending failed: 503'));

		const response = await post();

		expect(response.status).toBe(200);
		expect(log).toHaveBeenCalledExactlyOnceWith('Microsoft 365 sending failed: 503');
	});

	it.each([
		{ photo: new Blob(['%PDF-1.7']) },
		{ photo: 'kein Bild' },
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
		const response = await post(getForm(), { 'content-length': '15000001' });

		expect(response.status).toBe(400);
	});

	it('refuses very many files', async () => {
		const form = getForm();
		for (let count = 0; count < 10; count += 1) {
			form.append('application', jpeg);
		}

		const response = await post(form);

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
