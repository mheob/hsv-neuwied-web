import type { Entries } from '#/application/entries.ts';

/** Long enough for a slow connection on the pitch. */
const timeoutInMilliseconds = 30_000;

/**
 * Sends the finished PDF to the administration of the club. Besides the PDF only the name goes
 * along, because the administration finds the application by it.
 *
 * @param pdf - The filled-in application.
 * @param entries - The entries.
 * @param entries.firstName - The first name of the member.
 * @param entries.lastName - The last name of the member.
 * @returns Whether the application was stored. It is `false` without a connection, too.
 */
export async function sendApplication(
	pdf: Blob,
	{ firstName = '', lastName = '' }: Entries,
): Promise<boolean> {
	const body = new FormData();
	body.set('application', pdf, 'application.pdf');
	body.set('firstName', firstName);
	body.set('lastName', lastName);

	try {
		const response = await fetch('/api/application', {
			body,
			method: 'POST',
			signal: AbortSignal.timeout(timeoutInMilliseconds),
		});
		return response.ok;
	} catch {
		return false;
	}
}
