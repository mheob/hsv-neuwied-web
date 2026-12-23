/**
 * Shortens a name to the first letters of its first and last word.
 *
 * @param name - The name of a person.
 * @returns One or two letters.
 */
export function getInitials(name: string): string {
	const words = name.split(' ').filter(Boolean);
	const first = words.shift();
	const last = words.pop();

	return [first, last].map((word) => word?.charAt(0) ?? '').join('');
}
