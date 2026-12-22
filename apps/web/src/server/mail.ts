/** Settings of the Worker for sending mails. The secrets are missing until they are set in Cloudflare. */
export interface MailEnvironment {
	/** Application (client) ID of the app registration, a secret of the Worker. */
	M365_CLIENT_ID?: string | undefined;
	/** Client secret of the app registration, a secret of the Worker. */
	M365_CLIENT_SECRET?: string | undefined;
	/** The only mailbox the app may send from. */
	M365_SENDER?: string | undefined;
	/** Tenant ID or a verified domain of the club's Microsoft 365. */
	M365_TENANT?: string | undefined;
}

export interface Mail {
	/** Address an answer goes to, usually the one the visitor entered. */
	replyTo?: string;
	subject: string;
	/** Plain text: entries of a visitor are never read as HTML. */
	text: string;
	/** A club address. Other recipients are refused, so a form cannot be used to send spam. */
	to: string;
}

const timeoutInMilliseconds = 10_000;
const clubAddress = /^[^\s@,;<>]+@hsv-neuwied\.de$/iu;

const settingNames = [
	'M365_CLIENT_ID',
	'M365_CLIENT_SECRET',
	'M365_SENDER',
	'M365_TENANT',
] as const;

type Settings = Record<(typeof settingNames)[number], string>;

function getMissingSettings(environment: MailEnvironment): string[] {
	return settingNames.filter((name) => (environment[name] ?? '') === '');
}

function hasSettings(environment: MailEnvironment): environment is Settings {
	return getMissingSettings(environment).length === 0;
}

function getProperty(value: unknown, name: string): unknown {
	return typeof value === 'object' && value !== null ? Reflect.get(value, name) : undefined;
}

/**
 * Reads the error code of an answer. The descriptions stay out of the message, because they may
 * repeat personal data that must not reach the logs.
 *
 * @param response - An answer of Microsoft that reports an error
 * @returns The code, or `unknown` when the answer has none
 */
async function getErrorCode(response: Response): Promise<string> {
	try {
		const error = getProperty(await response.json(), 'error');
		const code = typeof error === 'string' ? error : getProperty(error, 'code');
		return typeof code === 'string' ? code : 'unknown';
	} catch {
		return 'unknown';
	}
}

async function getAccessToken(settings: Settings): Promise<string> {
	const tenant = encodeURIComponent(settings.M365_TENANT);
	const response = await fetch(`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`, {
		body: new URLSearchParams({
			client_id: settings.M365_CLIENT_ID,
			client_secret: settings.M365_CLIENT_SECRET,
			grant_type: 'client_credentials',
			scope: 'https://graph.microsoft.com/.default',
		}),
		method: 'POST',
		signal: AbortSignal.timeout(timeoutInMilliseconds),
	});

	if (!response.ok) {
		throw new Error(
			`Microsoft 365 sign-in failed: ${response.status} ${await getErrorCode(response)}`,
		);
	}

	const accessToken = getProperty(await response.json(), 'access_token');
	if (typeof accessToken !== 'string') {
		throw new TypeError('Microsoft 365 sign-in failed: the answer has no token');
	}

	return accessToken;
}

/**
 * Sends a mail from the mailbox of the website through Microsoft Graph. Throws when Microsoft does
 * not accept it. No copy stays in the mailbox: the entries of a visitor only reach the recipient.
 *
 * @param environment - The settings of the Worker
 * @param mail - The mail to a club address
 */
export async function sendMail(environment: MailEnvironment, mail: Mail): Promise<void> {
	if (!hasSettings(environment)) {
		throw new Error(`Mail settings are missing: ${getMissingSettings(environment).join(', ')}`);
	}
	if (!clubAddress.test(mail.to)) {
		throw new Error('The recipient of a mail has to be a club address');
	}

	const accessToken = await getAccessToken(environment);
	const sender = encodeURIComponent(environment.M365_SENDER);
	const response = await fetch(`https://graph.microsoft.com/v1.0/users/${sender}/sendMail`, {
		body: JSON.stringify({
			message: {
				body: { content: mail.text, contentType: 'Text' },
				...(mail.replyTo !== undefined && {
					replyTo: [{ emailAddress: { address: mail.replyTo } }],
				}),
				subject: mail.subject,
				toRecipients: [{ emailAddress: { address: mail.to } }],
			},
			saveToSentItems: false,
		}),
		headers: { authorization: `Bearer ${accessToken}`, 'content-type': 'application/json' },
		method: 'POST',
		signal: AbortSignal.timeout(timeoutInMilliseconds),
	});

	if (!response.ok) {
		throw new Error(
			`Microsoft 365 sending failed: ${response.status} ${await getErrorCode(response)}`,
		);
	}
}
