import {
	storeApplication,
	type StoredApplication,
	type StoredFile,
	type StoreEnvironment,
} from './application-store.ts';
import { type MailEnvironment, sendMail } from './mail.ts';
import { isFromElsewhere, isTooFast, type Limiter, readForm } from './requests.ts';

export interface ApplicationEnvironment extends MailEnvironment, StoreEnvironment {
	/** Slows down who sends many applications in a short time. Missing in local tests. */
	APPLICATION_LIMITER?: Limiter;
	/** The club address that hears about a new application. */
	APPLICATION_RECIPIENT?: string | undefined;
}

type Result = 'failed' | 'invalid' | 'stored' | 'too-many';

const statusCodes: Record<Result, number> = {
	failed: 502,
	invalid: 400,
	stored: 200,
	'too-many': 429,
};

/** The page makes photos smaller, so this is enough for many pages. */
const maxBytes = 15_000_000;
const maxFiles = 10;
const maxNameLength = 80;

function getName(form: FormData, name: string): string | undefined {
	const value = form.get(name);
	const text = typeof value === 'string' ? value.replaceAll(/\s+/gu, ' ').trim() : '';

	return text !== '' && text.length <= maxNameLength ? text : undefined;
}

// Trusts the first bytes of a file, not the type the browser names.
async function readFile(entry: File | string): Promise<StoredFile | undefined> {
	if (typeof entry === 'string') {
		return undefined;
	}
	const start = new Uint8Array(await entry.slice(0, 5).arrayBuffer());
	if (new TextDecoder().decode(start) === '%PDF-') {
		return { content: entry, type: 'application/pdf' };
	}

	return start[0] === 0xff && start[1] === 0xd8 && start[2] === 0xff
		? { content: entry, type: 'image/jpeg' }
		: undefined;
}

async function readApplication(form: FormData): Promise<StoredApplication | undefined> {
	const firstName = getName(form, 'firstName');
	const lastName = getName(form, 'lastName');
	const entries = form.getAll('application');
	const photoEntry = form.get('photo');
	if (
		firstName === undefined ||
		lastName === undefined ||
		entries.length === 0 ||
		entries.length > maxFiles
	) {
		return undefined;
	}

	const read = await Promise.all(entries.map(async (entry) => readFile(entry)));
	const files = read.filter((file) => file !== undefined);
	const photo = photoEntry === null ? undefined : await readFile(photoEntry);
	const isPhotoFine = photoEntry === null || photo?.type === 'image/jpeg';

	return files.length === entries.length && isPhotoFine
		? { files, firstName, lastName, photo }
		: undefined;
}

// Without the name of the member, because mails stay longer than the application.
async function announce(
	environment: ApplicationEnvironment,
	{ photo }: StoredApplication,
	libraryUrl: string | undefined,
	now: Date,
): Promise<void> {
	const received = new Intl.DateTimeFormat('de-DE', {
		dateStyle: 'medium',
		timeStyle: 'medium',
		timeZone: 'Europe/Berlin',
	}).format(now);

	try {
		await sendMail(environment, {
			subject: 'Website: Neuer Mitgliedsantrag',
			text: [
				'Über die Website wurde ein unterschriebener Mitgliedsantrag hochgeladen.',
				'',
				`Eingang: ${received} Uhr`,
				`Passbild: ${photo === undefined ? 'nein' : 'ja'}`,
				...(libraryUrl === undefined ? [] : [`Ablage: ${libraryUrl}`]),
				'',
				'Der Name des Ordners beginnt mit dem Datum des Eingangs und endet mit der Uhrzeit.',
				'Der Ordner wird 90 Tage nach dem Eingang automatisch endgültig gelöscht.',
			].join('\n'),
			to: environment.APPLICATION_RECIPIENT ?? '',
		});
	} catch (error) {
		// The application is stored, so the applicant does not have to send it again.
		console.error(error instanceof Error ? error.message : 'Sending the mail failed');
	}
}

async function handleForm(request: Request, environment: ApplicationEnvironment): Promise<Result> {
	const form = await readForm(request, maxBytes);
	const application = form === undefined ? undefined : await readApplication(form);
	if (application === undefined) {
		return 'invalid';
	}
	if (await isTooFast(request, environment.APPLICATION_LIMITER)) {
		return 'too-many';
	}

	const now = new Date();
	try {
		const { libraryUrl } = await storeApplication(environment, application, now);
		await announce(environment, application, libraryUrl, now);
		return 'stored';
	} catch (error) {
		// The messages of `storeApplication` carry no entries of the applicant.
		console.error(error instanceof Error ? error.message : 'Storing the application failed');
		return 'failed';
	}
}

/**
 * Takes a signed application, stores it in the protected SharePoint area and tells the
 * administration.
 *
 * @param request - The request with the files and the name of the member
 * @param environment - The settings of the Worker
 * @returns The answer for the script of the form
 */
export async function handleApplication(
	request: Request,
	environment: ApplicationEnvironment,
): Promise<Response> {
	const headers = { 'cache-control': 'no-store' };
	if (request.method !== 'POST') {
		return Response.json(
			{ result: 'invalid' },
			{ headers: { ...headers, allow: 'POST' }, status: 405 },
		);
	}
	if (isFromElsewhere(request)) {
		return Response.json({ result: 'invalid' }, { headers, status: 403 });
	}

	const result = await handleForm(request, environment);
	return Response.json({ result }, { headers, status: statusCodes[result] });
}
