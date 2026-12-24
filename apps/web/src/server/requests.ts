/* What all forms check before they look at the entries. */

/** Slows down who sends many forms in a short time. Missing in local tests. */
export interface Limiter {
	limit: (options: { key: string }) => Promise<{ success: boolean }>;
}

/**
 * Tells whether the form was sent from a page of another website.
 *
 * @param request - The request with the form
 * @returns `false` as well when the browser does not name the page
 */
export function isFromElsewhere(request: Request): boolean {
	const { origin } = new URL(request.url);

	return (request.headers.get('origin') ?? origin) !== origin;
}

/**
 * Reads the entries of a form.
 *
 * @param request - The request with the form
 * @param maxBytes - The largest size that is accepted
 * @returns The entries, or `undefined` when the request is too large or no form
 */
export async function readForm(request: Request, maxBytes: number): Promise<FormData | undefined> {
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

/**
 * Asks the limiter whether a visitor has sent too many forms.
 *
 * @param request - The request with the form
 * @param limiter - The limiter of the form
 * @returns Whether the form has to be refused
 */
export async function isTooFast(request: Request, limiter: Limiter | undefined): Promise<boolean> {
	const key = request.headers.get('cf-connecting-ip');
	if (limiter === undefined || key === null) {
		return false;
	}

	const { success } = await limiter.limit({ key });
	return !success;
}
