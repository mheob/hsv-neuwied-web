import type { Entries } from '#/application/entries.ts';

/** Long enough for a slow connection on the pitch. */
const timeoutInMilliseconds = 30_000;

/** The pauses before the second and the third try. */
const pausesInMilliseconds = [5000, 20_000];

type Outcome = 'refused' | 'stored' | 'unreachable';

async function send(body: FormData, signal: AbortSignal): Promise<Outcome> {
	try {
		const response = await fetch('/api/application', {
			body,
			method: 'POST',
			signal: AbortSignal.any([signal, AbortSignal.timeout(timeoutInMilliseconds)]),
		});
		if (response.ok) {
			return 'stored';
		}
		// The same application gets the same answer again, unless there were only too many at once.
		return response.status < 500 && response.status !== 429 ? 'refused' : 'unreachable';
	} catch {
		return 'unreachable';
	}
}

/**
 * Sends the finished PDF to the administration of the club, up to three times. Besides the PDF only
 * the name goes along, because the administration finds the application by it. The applicant hears
 * nothing about it: what counts is the application signed on paper.
 *
 * @param pdf - The filled-in application.
 * @param entries - The entries.
 * @param entries.firstName - The first name of the member.
 * @param entries.lastName - The last name of the member.
 * @param signal - Stops the transfer when a corrected application replaces this one.
 * @returns Whether the application was stored.
 */
export async function sendApplication(
	pdf: Blob,
	{ firstName = '', lastName = '' }: Entries,
	signal: AbortSignal,
): Promise<boolean> {
	const body = new FormData();
	body.set('application', pdf, 'application.pdf');
	body.set('firstName', firstName);
	body.set('lastName', lastName);

	let outcome = await send(body, signal);
	for (const pause of pausesInMilliseconds) {
		if (outcome !== 'unreachable' || signal.aborted) {
			break;
		}
		// eslint-disable-next-line no-await-in-loop -- Each try waits for the one before.
		await new Promise((resolve) => {
			setTimeout(resolve, pause);
		});
		if (!signal.aborted) {
			// eslint-disable-next-line no-await-in-loop -- Each try waits for the one before.
			outcome = await send(body, signal);
		}
	}
	return outcome === 'stored';
}
