import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { type ContactEnvironment, handleContact } from './contact.ts';
import { sendMail } from './mail.ts';

vi.mock(import('./mail.ts'), () => ({ sendMail: vi.fn<typeof sendMail>() }));

const recipients = {
	'group-e': {
		email: 'e-jugend@hsv-neuwied.de',
		label: 'E-Jugend',
		path: '/angebote/e-jugend',
	},
	'topic-a': { email: 'info@hsv-neuwied.de', label: 'Allgemeine Frage', path: '/kontakt' },
};

const entries = {
	birthYear: '2017',
	email: 'parent@example.com',
	message: 'Hallo\nzusammen',
	name: 'Vorname Nachname',
	phone: '',
	recipient: 'group-e',
	subject: '',
};

const limit = vi.fn<NonNullable<ContactEnvironment['CONTACT_LIMITER']>['limit']>();
const assets = vi.fn<ContactEnvironment['ASSETS']['fetch']>();
const environment: ContactEnvironment = {
	ASSETS: { fetch: assets },
	CONTACT_LIMITER: { limit },
};

async function post(
	changes: Record<string, string> = {},
	headers: Record<string, string> = {},
): Promise<Response> {
	const body = new URLSearchParams({ ...entries, ...changes }).toString();

	return handleContact(
		new Request('https://example.com/api/contact', {
			body,
			headers: {
				accept: 'application/json',
				'cf-connecting-ip': '192.0.2.1',
				'content-length': String(body.length),
				'content-type': 'application/x-www-form-urlencoded',
				...headers,
			},
			method: 'POST',
		}),
		environment,
	);
}

describe(handleContact, () => {
	beforeEach(() => {
		assets.mockResolvedValue(Response.json(recipients));
		limit.mockResolvedValue({ success: true });
	});

	afterEach(() => {
		vi.resetAllMocks();
	});

	it('sends the entries to the address of the group', async () => {
		const response = await post();

		expect(response.status).toBe(200);
		await expect(response.json()).resolves.toStrictEqual({ result: 'sent' });
		expect(sendMail).toHaveBeenCalledExactlyOnceWith(environment, {
			replyTo: 'parent@example.com',
			subject: 'Website: E-Jugend – Vorname Nachname',
			text: expect.stringMatching(
				/^Thema: E-Jugend\nName: Vorname Nachname\nE-Mail: parent@example\.com\nJahrgang des Kindes: 2017\n\nHallo\nzusammen\n\n--\n/u,
			),
			to: 'e-jugend@hsv-neuwied.de',
		});
	});

	it('keeps a line break in the name out of the subject', async () => {
		await post({ name: 'Vorname\r\nThema: x' });

		expect(vi.mocked(sendMail).mock.calls[0]?.[1].subject).toBe(
			'Website: E-Jugend – Vorname Thema: x',
		);
	});

	it.each([
		{ recipient: 'someone@hsv-neuwied.de' },
		{ recipient: 'toString' },
		{ name: ' ' },
		{ message: '' },
		{ message: 'x'.repeat(5001) },
		{ email: 'parent@example' },
		{ email: 'a@example.com,b@example.com' },
		{ birthYear: '17' },
	])('refuses the entry %o', async (changes) => {
		const response = await post(changes);

		expect(response.status).toBe(400);
		expect(sendMail).not.toHaveBeenCalled();
	});

	it('refuses a request that is no form', async () => {
		const response = await post({}, { 'content-type': 'application/json' });

		expect(response.status).toBe(400);
		expect(sendMail).not.toHaveBeenCalled();
	});

	it('adds the phone number when there is one', async () => {
		await post({ phone: '02631 123' });

		expect(vi.mocked(sendMail).mock.calls[0]?.[1].text).toContain('\nTelefon: 02631 123\n');
	});

	it('drops the message of a program without telling it', async () => {
		const response = await post({ subject: 'Angebot' });

		expect(response.status).toBe(200);
		expect(sendMail).not.toHaveBeenCalled();
	});

	it('stops somebody who sends too many messages', async () => {
		limit.mockResolvedValue({ success: false });
		const response = await post();

		expect(limit).toHaveBeenCalledWith({ key: '192.0.2.1' });
		expect(response.status).toBe(429);
		expect(sendMail).not.toHaveBeenCalled();
	});

	it('reports a failed mail and logs no entries', async () => {
		const log = vi.spyOn(console, 'error').mockReturnValue();
		vi.mocked(sendMail).mockRejectedValue(new Error('Microsoft 365 sending failed: 403 x'));
		const response = await post();

		expect(response.status).toBe(502);
		expect(log).toHaveBeenCalledExactlyOnceWith('Microsoft 365 sending failed: 403 x');
	});

	it('reports missing recipients', async () => {
		vi.spyOn(console, 'error').mockReturnValue();
		assets.mockResolvedValue(new Response('Seite nicht gefunden', { status: 404 }));
		const response = await post();

		expect(response.status).toBe(502);
		expect(sendMail).not.toHaveBeenCalled();
	});

	it.each([
		{ anchor: 'gesendet', message: 'Hallo' },
		{ anchor: 'nicht-gesendet', message: '' },
	])('leads back to #$anchor without JavaScript', async ({ anchor, message }) => {
		const response = await post({ message }, { accept: 'text/html' });

		expect(response.status).toBe(303);
		expect(response.headers.get('location')).toBe(`/angebote/e-jugend#${anchor}`);
	});

	it('refuses other websites, other methods and large requests', async () => {
		const foreign = await post({}, { origin: 'https://example.org' });
		const large = await post({}, { 'content-length': '50001' });
		const read = await handleContact(new Request('https://example.com/api/contact'), environment);

		expect([foreign.status, large.status, read.status]).toStrictEqual([403, 400, 405]);
		expect(sendMail).not.toHaveBeenCalled();
	});
});
