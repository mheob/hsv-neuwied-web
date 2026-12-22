/**
 * Sends the entries of a form to its address and asks for an answer a script can read.
 *
 * @param form - The form.
 * @returns Whether the server accepted the entries. It is `false` without a connection, too.
 */
export async function sendForm(form: HTMLFormElement): Promise<boolean> {
	try {
		const response = await fetch(form.action, {
			body: new FormData(form),
			headers: { accept: 'application/json' },
			method: 'POST',
		});
		return response.ok;
	} catch {
		return false;
	}
}
