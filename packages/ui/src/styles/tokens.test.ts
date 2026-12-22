import { readFile } from 'node:fs/promises';

import { beforeAll, describe, expect, it } from 'vite-plus/test';

/** The token file; read before the tests run. */
let css: string;

const THEMES = ['light', 'dark'] as const;
type Theme = (typeof THEMES)[number];

const TEXT = 4.5;
const NON_TEXT = 3;

/** Every surface a text or a control can sit on. */
const SURFACES = ['background', 'surface-subtle', 'surface', 'surface-raised'];

/** Foreground, the backgrounds it is used on, and the ratio WCAG 2.2 AA asks for. */
const PAIRS: [foreground: string, backgrounds: string[], minimum: number][] = [
	['foreground', [...SURFACES, 'surface-photo', 'field', 'selected'], TEXT],
	['foreground-soft', SURFACES, TEXT],
	['foreground-muted', [...SURFACES, 'field', 'selected'], TEXT],
	['heading', [...SURFACES, 'surface-photo', 'selected'], TEXT],
	['eyebrow', SURFACES, TEXT],
	['link', SURFACES, TEXT],
	['link-hover', SURFACES, TEXT],
	['error', SURFACES, TEXT],
	['success', SURFACES, TEXT],
	['primary-foreground', ['primary', 'primary-hover'], TEXT],
	['night-foreground', ['night', 'night-raised', 'blue-500'], TEXT],
	['night-soft', ['night', 'night-raised', 'blue-500'], TEXT],
	['night-muted', ['night', 'night-raised'], TEXT],
	['primary', SURFACES, NON_TEXT],
	['accent', SURFACES, NON_TEXT],
	['field-border', [...SURFACES, 'field'], NON_TEXT],
	['selected-border', [...SURFACES, 'selected'], NON_TEXT],
	['focus', SURFACES, NON_TEXT],
	['night-focus', ['night', 'night-raised', 'blue-500'], NON_TEXT],
];

function readColor(name: string, theme: Theme): string {
	const value = new RegExp(`--color-${name}: ([^;]+);`, 'u').exec(css)?.[1];
	const [light, dark = light] = value?.match(/#[\da-f]{6}/gu) ?? [];
	const color = theme === 'light' ? light : dark;
	if (color === undefined) {
		throw new Error(`No color token "${name}" in tokens.css`);
	}
	return color;
}

function getLuminance(color: string): number {
	const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
		const channel = Number.parseInt(color.slice(start, start + 2), 16) / 255;
		return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function getContrast(first: string, second: string): number {
	const luminances = [getLuminance(first), getLuminance(second)];
	return (Math.max(...luminances) + 0.05) / (Math.min(...luminances) + 0.05);
}

const cases = THEMES.flatMap((theme) =>
	PAIRS.flatMap(([foreground, backgrounds, minimum]) =>
		backgrounds.map((background) => ({ background, foreground, minimum, theme })),
	),
);

describe('color tokens', () => {
	beforeAll(async () => {
		css = await readFile(new URL('tokens.css', import.meta.url), 'utf8');
	});

	it('calculates the contrast like WCAG', () => {
		expect(getContrast('#000000', '#ffffff')).toBeCloseTo(21);
	});

	it.each(cases)(
		'$theme: $foreground on $background reaches $minimum:1',
		({ background, foreground, minimum, theme }) => {
			expect(
				getContrast(readColor(foreground, theme), readColor(background, theme)),
			).toBeGreaterThanOrEqual(minimum);
		},
	);
});
