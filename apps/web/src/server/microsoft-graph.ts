/* The way of the Worker into the club's Microsoft 365, shared by the mails and the applications. */

/** Settings of the Worker for the sign-in. The secrets are missing until they are set in Cloudflare. */
export interface GraphEnvironment {
	/** Application (client) ID of the app registration, a secret of the Worker. */
	M365_CLIENT_ID?: string | undefined;
	/** Client secret of the app registration, a secret of the Worker. */
	M365_CLIENT_SECRET?: string | undefined;
	/** Tenant ID or a verified domain of the club's Microsoft 365. */
	M365_TENANT?: string | undefined;
}

export type GraphSettings = Record<keyof GraphEnvironment, string>;

export const graphSettingNames = ['M365_CLIENT_ID', 'M365_CLIENT_SECRET', 'M365_TENANT'] as const;

/** Every address of Microsoft Graph starts like this. The access token goes nowhere else. */
export const graphUrl = 'https://graph.microsoft.com/v1.0';

const timeoutInMilliseconds = 10_000;

/**
 * Reads a property of an answer whose shape is not known.
 *
 * @param value - The answer or a part of it
 * @param name - The name of the property
 * @returns The property, or `undefined` when there is none
 */
export function getProperty(value: unknown, name: string): unknown {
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

async function request(url: string, init: RequestInit, action: string): Promise<Response> {
	const response = await fetch(url, {
		...init,
		signal: AbortSignal.timeout(timeoutInMilliseconds),
	});
	if (!response.ok) {
		throw new Error(
			`Microsoft 365 ${action} failed: ${response.status} ${await getErrorCode(response)}`,
		);
	}
	return response;
}

/**
 * Signs in as the app of the website.
 *
 * @param settings - The settings of the Worker
 * @returns The access token
 */
export async function getAccessToken(settings: GraphSettings): Promise<string> {
	const tenant = encodeURIComponent(settings.M365_TENANT);
	const response = await request(
		`https://login.microsoftonline.com/${tenant}/oauth2/v2.0/token`,
		{
			body: new URLSearchParams({
				client_id: settings.M365_CLIENT_ID,
				client_secret: settings.M365_CLIENT_SECRET,
				grant_type: 'client_credentials',
				scope: 'https://graph.microsoft.com/.default',
			}),
			method: 'POST',
		},
		'sign-in',
	);

	const accessToken = getProperty(await response.json(), 'access_token');
	if (typeof accessToken !== 'string') {
		throw new TypeError('Microsoft 365 sign-in failed: the answer has no token');
	}

	return accessToken;
}

/**
 * Sends a request to Microsoft Graph. Throws with the code of Microsoft when it is refused.
 *
 * @param accessToken - The token from `getAccessToken`
 * @param url - The address, below `graphUrl`
 * @param options - The request
 * @param options.action - What the request does, for the message of an error
 * @param options.body - The content to send
 * @param options.contentType - The type of the content
 * @param options.method - The method, `GET` when it is missing
 * @returns The answer
 */
export async function callGraph(
	accessToken: string,
	url: string,
	{
		action,
		body,
		contentType,
		method = 'GET',
	}: { action: string; body?: BodyInit; contentType?: string; method?: string },
): Promise<Response> {
	if (!url.startsWith(`${graphUrl}/`)) {
		throw new Error(`Microsoft 365 ${action} failed: the address is not one of Microsoft Graph`);
	}

	return request(
		url,
		{
			headers: {
				authorization: `Bearer ${accessToken}`,
				...(contentType !== undefined && { 'content-type': contentType }),
			},
			method,
			...(body !== undefined && { body }),
		},
		action,
	);
}
