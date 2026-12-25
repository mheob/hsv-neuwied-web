import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { sendMail } from './mail.ts';

const environment = {
	M365_CLIENT_ID: 'client-id',
	M365_CLIENT_SECRET: 'client-secret',
	M365_SENDER: 'website@hsv-neuwied.de',
	M365_TENANT: 'hsv-neuwied.de',
};

const mail = {
	replyTo: 'parent@example.com',
	subject: 'Probetraining',
	text: 'Hallo\nzusammen',
	to: 'e-jugend@hsv-neuwied.de',
};

const fetchMock = vi.fn<typeof fetch>();

function answerWithToken(): void {
	fetchMock.mockResolvedValueOnce(Response.json({ access_token: 'token' }));
}

function getRequests(): Request[] {
	return fetchMock.mock.calls.map(([url, init]) => new Request(url, init));
}

describe(sendMail, () => {
	beforeEach(() => {
		vi.stubGlobal('fetch', fetchMock);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		fetchMock.mockReset();
	});

	it('gets a token and sends the mail from the mailbox of the website', async () => {
		answerWithToken();
		fetchMock.mockResolvedValueOnce(new Response(null, { status: 202 }));

		await sendMail(environment, mail);

		const [tokenRequest, mailRequest] = getRequests();

		expect(tokenRequest?.url).toBe(
			'https://login.microsoftonline.com/hsv-neuwied.de/oauth2/v2.0/token',
		);

		const tokenForm = new URLSearchParams(await tokenRequest?.text());

		expect(Object.fromEntries(tokenForm)).toStrictEqual({
			client_id: 'client-id',
			client_secret: 'client-secret',
			grant_type: 'client_credentials',
			scope: 'https://graph.microsoft.com/.default',
		});

		expect(mailRequest?.url).toBe(
			'https://graph.microsoft.com/v1.0/users/website%40hsv-neuwied.de/sendMail',
		);
		expect(mailRequest?.headers.get('authorization')).toBe('Bearer token');
		await expect(mailRequest?.json()).resolves.toStrictEqual({
			message: {
				body: { content: 'Hallo\nzusammen', contentType: 'Text' },
				replyTo: [{ emailAddress: { address: 'parent@example.com' } }],
				subject: 'Probetraining',
				toRecipients: [{ emailAddress: { address: 'e-jugend@hsv-neuwied.de' } }],
			},
			saveToSentItems: false,
		});
	});

	it('leaves out the reply address when there is none', async () => {
		answerWithToken();
		fetchMock.mockResolvedValueOnce(new Response(null, { status: 202 }));

		await sendMail(environment, { subject: mail.subject, text: mail.text, to: mail.to });

		await expect(getRequests()[1]?.text()).resolves.not.toContain('replyTo');
	});

	it('attaches a file', async () => {
		answerWithToken();
		fetchMock.mockResolvedValueOnce(new Response(null, { status: 202 }));

		await sendMail(environment, {
			...mail,
			attachment: { content: new Blob(['%PDF-']), name: 'Antrag.pdf', type: 'application/pdf' },
		});

		await expect(getRequests()[1]?.json()).resolves.toMatchObject({
			message: {
				attachments: [
					{
						'@odata.type': '#microsoft.graph.fileAttachment',
						contentBytes: 'JVBERi0=',
						contentType: 'application/pdf',
						name: 'Antrag.pdf',
					},
				],
			},
		});
	});

	it.each([
		'someone@example.com',
		'someone@hsv-neuwied.de.example.com',
		'someone@example.com,info@hsv-neuwied.de',
		'@hsv-neuwied.de',
	])('refuses the recipient %s outside the club', async (to) => {
		await expect(sendMail(environment, { ...mail, to })).rejects.toThrow('club address');
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('names the missing settings', async () => {
		await expect(
			sendMail({ ...environment, M365_CLIENT_ID: undefined, M365_CLIENT_SECRET: '' }, mail),
		).rejects.toThrow('M365_CLIENT_ID, M365_CLIENT_SECRET');
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('reports a refused sign-in with the code of Microsoft', async () => {
		fetchMock.mockResolvedValueOnce(
			Response.json(
				{ error: 'invalid_client', error_description: 'AADSTS7000222: expired' },
				{ status: 401 },
			),
		);

		await expect(sendMail(environment, mail)).rejects.toThrow(
			'Microsoft 365 sign-in failed: 401 invalid_client',
		);
		expect(fetchMock).toHaveBeenCalledOnce();
	});

	it('reports a sign-in without a token', async () => {
		fetchMock.mockResolvedValueOnce(Response.json({}));

		await expect(sendMail(environment, mail)).rejects.toThrow('no token');
	});

	it('reports a refused mail without its content', async () => {
		answerWithToken();
		fetchMock.mockResolvedValueOnce(
			Response.json({ error: { code: 'ErrorAccessDenied', message: 'x' } }, { status: 403 }),
		);

		await expect(sendMail(environment, mail)).rejects.toThrow(
			/^Microsoft 365 sending failed: 403 ErrorAccessDenied$/u,
		);
	});

	it('reports an answer that is no JSON', async () => {
		answerWithToken();
		fetchMock.mockResolvedValueOnce(new Response('Bad gateway', { status: 502 }));

		await expect(sendMail(environment, mail)).rejects.toThrow('sending failed: 502 unknown');
	});
});
