/** Long enough for the PDF over a slow connection. */
const timeoutInMilliseconds = 60_000;

/**
 * Sends the filled-in application to the coach of a team or group.
 *
 * @param pdf - The application.
 * @param recipient - The id of the team or group.
 * @returns Whether the mail is on its way. It is `false` without a connection, too.
 */
export async function sendToCoach(pdf: Blob, recipient: string): Promise<boolean> {
	const body = new FormData();
	body.set('recipient', recipient);
	body.set('application', pdf, 'application');
	try {
		const response = await fetch('/api/application/coach', {
			body,
			method: 'POST',
			signal: AbortSignal.timeout(timeoutInMilliseconds),
		});
		return response.ok;
	} catch {
		return false;
	}
}
