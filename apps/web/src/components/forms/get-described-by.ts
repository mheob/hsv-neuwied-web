/**
 * Lists the ids of the messages a field is described by, the error first.
 *
 * @param id - The prefix of the element ids.
 * @param messages - The hint and the error of the field.
 * @param messages.error - The error message.
 * @param messages.hint - The help text.
 * @returns The value for `aria-describedby`, or `undefined` without a message.
 */
export function getDescribedBy(
	id: string,
	{ error, hint }: { error?: string | undefined; hint?: string | undefined },
): string | undefined {
	const ids = [
		...(error === undefined ? [] : [`${id}-error`]),
		...(hint === undefined ? [] : [`${id}-hint`]),
	];

	return ids.length > 0 ? ids.join(' ') : undefined;
}
