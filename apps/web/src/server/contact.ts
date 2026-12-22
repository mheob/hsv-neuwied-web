import { type Mail, type MailEnvironment, sendMail } from './mail.ts';

/** Who gets the messages of a form, written by `pages/contact-recipients.json.ts`. */
export interface Recipient {
	/** A club address. */
	email: string;
	/** The topic, team or group. */
	label: string;
	/** The page the form is on. */
	path: string;
}

export interface ContactEnvironment extends MailEnvironment {
	/** The static files in `dist`. */
	ASSETS: { fetch: (request: Request) => Promise<Response> };
	/** Slows down who sends many messages in a short time. Missing in local tests. */
	CONTACT_LIMITER?: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
}

interface Message {
	birthYear: string;
	email: string;
	message: string;
	name: string;
	phone: string;
}

type Result = 'failed' | 'invalid' | 'sent' | 'too-many';

const statusCodes: Record<Result, number> = {
	failed: 502,
	invalid: 400,
	sent: 200,
	'too-many': 429,
};

const maxBytes = 50_000;
const maxLengths = { birthYear: 4, email: 254, message: 5000, name: 100, phone: 40 };
const emailPattern = /^[^\s@,;<>]+@(?:[^\s@,;<>.]+\.)+[^\s@,;<>.]+$/u;
const birthYearPattern = /^(?:19|20)\d{2}$/u;

function getText(form: FormData, name: string): string {
	const value = form.get(name);
	return typeof value === 'string' ? value.trim() : '';
}

// A line break in a single line could fake another entry of the mail.
function getLine(form: FormData, name: string): string {
	return getText(form, name).replaceAll(/\s+/gu, ' ');
}

function readMessage(form: FormData): Message | undefined {
	const message: Message = {
		birthYear: getLine(form, 'birthYear'),
		email: getLine(form, 'email'),
		message: getText(form, 'message'),
		name: getLine(form, 'name'),
		phone: getLine(form, 'phone'),
	};
	const isValid =
		message.name !== '' &&
		message.message !== '' &&
		emailPattern.test(message.email) &&
		(message.birthYear === '' || birthYearPattern.test(message.birthYear)) &&
		message.name.length <= maxLengths.name &&
		message.email.length <= maxLengths.email &&
		message.phone.length <= maxLengths.phone &&
		message.message.length <= maxLengths.message;

	return isValid ? message : undefined;
}

function isRecipient(value: unknown): value is Recipient {
	return (
		typeof value === 'object' &&
		value !== null &&
		['email', 'label', 'path'].every((name) => typeof Reflect.get(value, name) === 'string')
	);
}

async function findRecipient(
	request: Request,
	environment: ContactEnvironment,
	id: string,
): Promise<Recipient | 'unavailable' | undefined> {
	const file = await environment.ASSETS.fetch(
		new Request(new URL('/contact-recipients.json', request.url)),
	);
	if (!file.ok) {
		console.error(`The recipients of the contact forms are missing: ${file.status}`);
		return 'unavailable';
	}

	const recipients: unknown = await file.json();
	const recipient: unknown =
		typeof recipients === 'object' && recipients !== null && Object.hasOwn(recipients, id)
			? Reflect.get(recipients, id)
			: undefined;

	return isRecipient(recipient) ? recipient : undefined;
}

function writeText(
	{ birthYear, email, message, name, phone }: Message,
	recipient: Recipient,
): string {
	const entries = [
		`Thema: ${recipient.label}`,
		`Name: ${name}`,
		`E-Mail: ${email}`,
		phone === '' ? undefined : `Telefon: ${phone}`,
		birthYear === '' ? undefined : `Jahrgang des Kindes: ${birthYear}`,
	].filter((entry) => entry !== undefined);

	return [
		...entries,
		'',
		message,
		'',
		'--',
		`Gesendet über das Kontaktformular der Website (${recipient.path}).`,
		'Deine Antwort auf diese E-Mail geht direkt an die Person, die geschrieben hat.',
	].join('\n');
}

async function readForm(request: Request): Promise<FormData | undefined> {
	const length = Number(request.headers.get('content-length') ?? Number.NaN);
	if (Number.isNaN(length) || length > maxBytes) {
		return undefined;
	}

	try {
		return await request.formData();
	} catch {
		return undefined;
	}
}

async function isTooFast(request: Request, environment: ContactEnvironment): Promise<boolean> {
	const key = request.headers.get('cf-connecting-ip');
	if (environment.CONTACT_LIMITER === undefined || key === null) {
		return false;
	}

	const { success } = await environment.CONTACT_LIMITER.limit({ key });
	return !success;
}

async function trySending(environment: ContactEnvironment, mail: Mail): Promise<boolean> {
	try {
		await sendMail(environment, mail);
		return true;
	} catch (error) {
		// The messages of `sendMail` carry no entries of the visitor.
		console.error(error instanceof Error ? error.message : 'Sending the mail failed');
		return false;
	}
}

async function handleForm(
	request: Request,
	environment: ContactEnvironment,
): Promise<{ path?: string; result: Result }> {
	const form = await readForm(request);
	if (form === undefined) {
		return { result: 'invalid' };
	}

	const recipient = await findRecipient(request, environment, getText(form, 'recipient'));
	if (recipient === undefined) {
		return { result: 'invalid' };
	}
	if (recipient === 'unavailable') {
		return { result: 'failed' };
	}

	const { path } = recipient;
	// People do not see this field. A program that fills it in learns nothing from the answer.
	if (getText(form, 'subject') !== '') {
		return { path, result: 'sent' };
	}

	const message = readMessage(form);
	if (message === undefined) {
		return { path, result: 'invalid' };
	}
	if (await isTooFast(request, environment)) {
		return { path, result: 'too-many' };
	}

	const isSent = await trySending(environment, {
		replyTo: message.email,
		subject: `Website: ${recipient.label} – ${message.name}`,
		text: writeText(message, recipient),
		to: recipient.email,
	});
	return { path, result: isSent ? 'sent' : 'failed' };
}

/**
 * Takes a message of a contact form and sends it to the club address of the topic, team or group.
 * The script of the form gets JSON. Without JavaScript the browser goes back to the page, where
 * `#gesendet` or `#nicht-gesendet` shows the matching text.
 *
 * @param request - The request with the entries of the form
 * @param environment - The settings of the Worker
 * @returns The answer for the browser
 */
export async function handleContact(
	request: Request,
	environment: ContactEnvironment,
): Promise<Response> {
	const headers = { 'cache-control': 'no-store' };
	if (request.method !== 'POST') {
		return Response.json(
			{ result: 'invalid' },
			{ headers: { ...headers, allow: 'POST' }, status: 405 },
		);
	}

	const { origin } = new URL(request.url);
	if ((request.headers.get('origin') ?? origin) !== origin) {
		return Response.json({ result: 'invalid' }, { headers, status: 403 });
	}

	const { path = '/kontakt', result } = await handleForm(request, environment);
	if (request.headers.get('accept')?.includes('application/json') === true) {
		return Response.json({ result }, { headers, status: statusCodes[result] });
	}

	const anchor = result === 'sent' ? 'gesendet' : 'nicht-gesendet';
	return new Response(null, {
		headers: { ...headers, location: `${path}#${anchor}` },
		status: 303,
	});
}
