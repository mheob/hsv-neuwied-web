/** Every locale the site is prepared for. German is the only one with content in the MVP. */
export const locales = ['de', 'en'] as const;

export type Locale = (typeof locales)[number];

/** Served without a URL prefix; every other locale lives under `/<locale>/`. */
export const defaultLocale = 'de' satisfies Locale;

const localeSet: ReadonlySet<string> = new Set(locales);

/**
 * Narrows a string to a supported locale.
 *
 * @param value - The string to check, e.g. the first segment of a pathname.
 * @returns Whether `value` is one of the supported locales.
 */
export function isLocale(value: string | undefined): value is Locale {
	return value !== undefined && localeSet.has(value);
}
