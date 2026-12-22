/**
 * Joins class names and leaves out the empty ones.
 *
 * @param names - The class names; `undefined` and `false` are skipped.
 * @returns The value for `className`.
 */
export function joinClassNames(...names: (string | false | undefined)[]): string {
	return names.filter(Boolean).join(' ');
}
