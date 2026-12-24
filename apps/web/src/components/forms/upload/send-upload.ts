/** Long enough for photos over a slow connection. */
const timeoutInMilliseconds = 120_000;

/**
 * Sends the signed application to the administration of the club.
 *
 * @param body - The name of the member and the files.
 * @returns Whether it was stored. It is `false` without a connection, too.
 */
export async function sendUpload(body: FormData): Promise<boolean> {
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
