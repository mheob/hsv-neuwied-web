import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { type CoachMailEnvironment, handleCoachMail } from './coach-mail.ts';
import { sendMail } from './mail.ts';

vi.mock(import('./mail.ts'), () => ({ sendMail: vi.fn<typeof sendMail>() }));

const limit = vi.fn<NonNullable<CoachMailEnvironment['APPLICATION_LIMITER']>['limit']>();
const fetchFile = vi.fn<CoachMailEnvironment['ASSETS']['fetch']>();
const environment: CoachMailEnvironment = {
	APPLICATION_LIMITER: { limit },
	ASSETS: { fetch: fetchFile },
};
const recipients = {
	'coach-e': { email: 'ejugend@hsv-neuwied.de', label: 'E-Jugend', path: '/x' },
	'topic-a': { email: 'info@hsv-neuwied.de', label: 'Allgemeine Frage', path: '/kontakt' },
};
const pdf = new Blob(['%PDF-1.7 …'], { type: 'application/pdf' });

async function post(
	changes: Record<string, Blob | string> = {},
	headers: Record<string, string> = {},
): Promise<Response> {
	const body = new FormData();
	for (const [name, value] of Object.entries({
		application: pdf,
		recipient: 'coach-e',
		...changes,
	})) {
		body.set(name, value);
	}

	return handleCoachMail(
		new Request('https://example.com/api/application/coach', {
			body,
			headers: { 'cf-connecting-ip': '192.0.2.1', 'content-length': '1000', ...headers },
			method: 'POST',
		}),
		environment,
	);
}

describe(handleCoachMail, () => {
	beforeEach(() => {
		limit.mockResolvedValue({ success: true });
		fetchFile.mockResolvedValue(Response.json(recipients));
	});

	afterEach(() => {
		vi.resetAllMocks();
		vi.restoreAllMocks();
	});

	it('sends the PDF to the address of the team', async () => {
		const response = await post();
		const mail = vi.mocked(sendMail).mock.calls[0]?.[1];

		expect(response.status).toBe(200);
		expect(response.headers.get('cache-control')).toBe('no-store');
		await expect(response.json()).resolves.toStrictEqual({ result: 'sent' });
		expect(sendMail).toHaveBeenCalledOnce();
		expect(mail).toMatchObject({
			attachment: { name: 'HSV-Mitgliedsantrag.pdf', type: 'application/pdf' },
			subject: 'Website: Mitgliedsantrag zum Ausdrucken (E-Jugend)',
			to: 'ejugend@hsv-neuwied.de',
		});
		await expect(mail?.attachment?.content.text()).resolves.toBe('%PDF-1.7 …');
	});

	it('tells the coach where to upload and to delete the mail', async () => {
		await post();

		const text = vi.mocked(sendMail).mock.calls[0]?.[1].text;

		expect(text).toContain('https://example.com/mitglied-werden/hochladen');
		expect(text).toContain('Lösch sie');
	});

	it.each([
		{ application: 'kein PDF' },
		{ application: new Blob(['<html>']) },
		{ recipient: '' },
		{ recipient: 'coach-x' },
		{ recipient: 'topic-a' },
		{ recipient: 'someone@example.com' },
	])('refuses the entry %o', async (changes) => {
		const response = await post(changes);

		expect(response.status).toBe(400);
		expect(sendMail).not.toHaveBeenCalled();
	});

	it('refuses a file that is too large', async () => {
		const response = await post({}, { 'content-length': '2000001' });

		expect(response.status).toBe(400);
	});

	it('refuses other websites and other methods', async () => {
		const foreign = await post({}, { origin: 'https://example.org' });
		const get = await handleCoachMail(
			new Request('https://example.com/api/application/coach'),
			environment,
		);

		expect(foreign.status).toBe(403);
		expect(get.status).toBe(405);
		expect(sendMail).not.toHaveBeenCalled();
	});

	it('slows down who sends many applications', async () => {
		limit.mockResolvedValue({ success: false });

		const response = await post();

		expect(response.status).toBe(429);
		expect(sendMail).not.toHaveBeenCalled();
	});

	it('reports a mail that cannot be sent', async () => {
		const log = vi.spyOn(console, 'error').mockReturnValue();
		vi.mocked(sendMail).mockRejectedValue(new Error('Microsoft 365 sending failed: 503'));

		const response = await post();

		expect(response.status).toBe(502);
		expect(log).toHaveBeenCalledExactlyOnceWith('Microsoft 365 sending failed: 503');
	});

	it('reports missing recipients', async () => {
		vi.spyOn(console, 'error').mockReturnValue();
		fetchFile.mockResolvedValue(new Response(null, { status: 404 }));

		const response = await post();

		expect(response.status).toBe(502);
	});
});
