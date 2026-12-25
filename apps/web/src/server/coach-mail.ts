import { sitePages } from '@hsv-web/shared';

import { type MailEnvironment, sendMail } from './mail.ts';
import { findRecipient, type RecipientEnvironment } from './recipients.ts';
import { isFromElsewhere, isTooFast, type Limiter, readForm } from './requests.ts';

export interface CoachMailEnvironment extends MailEnvironment, RecipientEnvironment {
	/** Slows down who sends many applications in a short time. Missing in local tests. */
	APPLICATION_LIMITER?: Limiter;
}

type Result = 'failed' | 'invalid' | 'sent' | 'too-many';

const statusCodes: Record<Result, number> = {
	failed: 502,
	invalid: 400,
	sent: 200,
	'too-many': 429,
};

/** Several times the size of a filled-in application, and small enough for a mail. */
const maxBytes = 2_000_000;
const pdfStart = '%PDF-';
/** The prefix keeps the ids apart from those of the contact forms. */
const coachIdPrefix = 'coach-';
const uploadPath = sitePages.find(({ id }) => id === 'uploadPage')?.path ?? '/';

async function readPdf(form: FormData): Promise<Blob | undefined> {
	const entry = form.get('application');
	if (entry === null || typeof entry === 'string') {
		return undefined;
	}

	// Trusts the first bytes of the file, not the type the browser names.
	return (await entry.slice(0, pdfStart.length).text()) === pdfStart ? entry : undefined;
}

// Without the name of the member: it is in the PDF, and the subject of a mail shows up in many places.
function writeText(label: string, uploadUrl: string): string {
	return [
		'Hallo,',
		'',
		`jemand möchte Mitglied im HSV werden (${label}) und kann den Antrag nicht selbst ausdrucken.`,
		'Der ausgefüllte Antrag hängt an dieser E-Mail. Name und Kontaktdaten stehen darin.',
		'',
		'So geht es weiter:',
		'1. Druck den Antrag aus und nimm ihn zum nächsten Training mit.',
		'2. Lass Ort und Datum eintragen und den Antrag unterschreiben. Bei Minderjährigen unterschreiben alle Erziehungsberechtigten.',
		`3. Der unterschriebene Antrag wird hier hochgeladen: ${uploadUrl}`,
		'   Wer aktiv Fußball spielt, braucht dazu ein Passbild. Du kannst den Antrag auch bei der Verwaltung abgeben.',
		'',
		'Wichtig: Der Antrag enthält persönliche Daten und meist auch die Bankverbindung. Leite diese E-Mail nicht weiter. Lösch sie und die gespeicherte Datei nach dem Ausdrucken, auch aus dem Papierkorb.',
		'',
		'--',
		'Automatisch gesendet über den Online-Antrag der Website. Antworten auf diese E-Mail liest niemand.',
	].join('\n');
}

async function handleForm(request: Request, environment: CoachMailEnvironment): Promise<Result> {
	const form = await readForm(request, maxBytes);
	const id = form?.get('recipient');
	const pdf = form === undefined ? undefined : await readPdf(form);
	if (pdf === undefined || typeof id !== 'string' || !id.startsWith(coachIdPrefix)) {
		return 'invalid';
	}
	if (await isTooFast(request, environment.APPLICATION_LIMITER)) {
		return 'too-many';
	}

	try {
		const recipient = await findRecipient(request, environment, id);
		if (recipient === undefined || recipient === 'unavailable') {
			return recipient === undefined ? 'invalid' : 'failed';
		}

		await sendMail(environment, {
			attachment: { content: pdf, name: 'HSV-Mitgliedsantrag.pdf', type: 'application/pdf' },
			subject: `Website: Mitgliedsantrag zum Ausdrucken (${recipient.label})`,
			text: writeText(recipient.label, new URL(uploadPath, request.url).href),
			to: recipient.email,
		});
		return 'sent';
	} catch (error) {
		// The messages of `sendMail` carry no entries of the applicant.
		console.error(error instanceof Error ? error.message : 'Sending the mail failed');
		return 'failed';
	}
}

/**
 * Sends a filled-in application to the coach of a team or group, who prints it for somebody without a
 * printer. Nothing is stored.
 *
 * @param request - The request with the PDF and the id of the team or group
 * @param environment - The settings of the Worker
 * @returns The answer for the script of the form
 */
export async function handleCoachMail(
	request: Request,
	environment: CoachMailEnvironment,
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
