/** Splits off the leading © of the editors' text, so the year can stand between both. */
export function getCopyrightName(copyright: string): string {
	return copyright.replace(/^\s*©\s*/u, '');
}
