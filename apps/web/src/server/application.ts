import { storeApplication, type StoreEnvironment } from './application-store.ts';
import { isFromElsewhere, isTooFast, type Limiter, readForm } from './requests.ts';

export interface ApplicationEnvironment extends StoreEnvironment {
	/** Slows down who sends many applications in a short time. Missing in local tests. */
	APPLICATION_LIMITER?: Limiter;
}

type Result = 'failed' | 'invalid' | 'stored' | 'too-many';

const statusCodes: Record<Result, number> = {
	failed: 502,
	invalid: 400,
	stored: 200,
	'too-many': 429,
};

/** A filled-in application has about 200 KB. */
const maxBytes = 2_000_000;
const maxNameLength = 80;
const pdfStart = '%PDF-';

function getName(form: FormData, name: string): string | undefined {
	const value = form.get(name);
	const text = typeof value === 'string' ? value.replaceAll(/\s+/gu, ' ').trim() : '';

	return text !== '' && text.length <= maxNameLength ? text : undefined;
}

async function getPdf(form: FormData): Promise<Blob | undefined> {
	const file = form.get('application');
	if (file === null || typeof file === 'string') {
		return undefined;
	}

	return (await file.slice(0, pdfStart.length).text()) === pdfStart ? file : undefined;
}

async function handleForm(request: Request, environment: ApplicationEnvironment): Promise<Result> {
	const form = await readForm(request, maxBytes);
	if (form === undefined) {
		return 'invalid';
	}

	const firstName = getName(form, 'firstName');
	const lastName = getName(form, 'lastName');
	const pdf = await getPdf(form);
	if (firstName === undefined || lastName === undefined || pdf === undefined) {
		return 'invalid';
	}
	if (await isTooFast(request, environment.APPLICATION_LIMITER)) {
		return 'too-many';
	}

	try {
		await storeApplication(environment, { firstName, lastName, pdf }, new Date());
		return 'stored';
	} catch (error) {
		// The messages of `storeApplication` carry no entries of the applicant.
		console.error(error instanceof Error ? error.message : 'Storing the application failed');
		return 'failed';
	}
}

/**
 * Takes the finished PDF of the application form and stores it in the protected SharePoint area. The
 * browser creates the PDF, because that takes more computing time than the Worker may use.
 *
 * @param request - The request with the PDF and the name of the member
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
