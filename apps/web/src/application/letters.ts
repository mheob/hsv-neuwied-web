/* The letters that the font of the PDF knows. It comes in three files, each with letters of its own. */

export const fontNames = ['latin', 'latin-ext', 'vietnamese'] as const;

export type FontName = (typeof fontNames)[number];

const letters: Record<FontName, RegExp> = {
	latin: /^[\u{20}-\u{7E}\u{A0}-\u{FF}ıŒœ–—‘’‚“”„…€]$/u,
	'latin-ext':
		/^[\u{100}-\u{113}\u{116}-\u{12B}\u{12D}-\u{130}\u{133}-\u{137}\u{139}-\u{13E}\u{140}-\u{148}\u{14A}-\u{14D}\u{14F}-\u{151}\u{154}-\u{17E}\u{218}-\u{21B}\u{1E80}-\u{1E85}]$/u,
	vietnamese: /^[ƠơƯư\u{1EA0}-\u{1EF9}]$/u,
};

/**
 * Finds the file of the font that holds a character.
 *
 * @param character - One character.
 * @returns The name of the file, or `undefined` if the font does not know the character.
 */
export function getFontName(character: string): FontName | undefined {
	return fontNames.find((name) => letters[name].test(character));
}

/**
 * Tells whether the PDF can show a text.
 *
 * @param text - The text.
 * @returns `false` as soon as one character is missing, e.g. for Cyrillic letters.
 */
export function isPrintable(text: string): boolean {
	return Array.from(text).every((character) => getFontName(character) !== undefined);
}
