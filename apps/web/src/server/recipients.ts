/* The addresses the forms may send to. */

/** Who gets the messages of a form, written by `pages/contact-recipients.json.ts`. */
export interface Recipient {
	/** A club address. */
	email: string;
	/** The topic, team or group. */
	label: string;
	/** The page the form is on. */
	path: string;
}

export interface RecipientEnvironment {
	/** The static files in `dist`. */
	ASSETS: { fetch: (request: Request) => Promise<Response> };
}

function isRecipient(value: unknown): value is Recipient {
	return (
		typeof value === 'object' &&
		value !== null &&
		['email', 'label', 'path'].every((name) => typeof Reflect.get(value, name) === 'string')
	);
}

/**
 * Looks up the address of a recipient. The forms only name an id, so nobody can choose the address.
 *
 * @param request - The request with the form
 * @param environment - The settings of the Worker
 * @param id - The id from the form
 * @returns The recipient, `undefined` for an unknown id or `unavailable` without the file
 */
export async function findRecipient(
	request: Request,
	environment: RecipientEnvironment,
	id: string,
): Promise<Recipient | 'unavailable' | undefined> {
	const file = await environment.ASSETS.fetch(
		new Request(new URL('/contact-recipients.json', request.url)),
	);
	if (!file.ok) {
		console.error(`The recipients of the forms are missing: ${file.status}`);
		return 'unavailable';
	}

	const recipients: unknown = await file.json();
	const recipient: unknown =
		typeof recipients === 'object' && recipients !== null && Object.hasOwn(recipients, id)
			? Reflect.get(recipients, id)
			: undefined;

	return isRecipient(recipient) ? recipient : undefined;
}
