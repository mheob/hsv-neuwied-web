import { defaultLocale, isLocale, type Locale } from './config.ts';
import { de } from './de.ts';
import { en } from './en.ts';
import type { Dictionary, PartialDictionary, TranslationKey } from './types.ts';

const dictionaries = { de, en } satisfies Record<Locale, PartialDictionary>;

function lookup(dictionary: PartialDictionary, key: TranslationKey): string | undefined {
	let current: unknown = dictionary;

	for (const part of key.split('.')) {
		if (typeof current !== 'object' || current === null) {
			return undefined;
		}
		current = Reflect.get(current, part);
	}

	return typeof current === 'string' ? current : undefined;
}

/**
 * Returns the translation function of a locale. A text the locale does not translate yet falls
 * back to German, so a page never shows a bare key.
 *
 * @param locale - The locale of the current page.
 * @returns A function that returns the text for a key such as `header.menu`.
 */
export function useTranslations(locale: Locale): (key: TranslationKey) => string {
	return (key) => lookup(dictionaries[locale], key) ?? lookup(de satisfies Dictionary, key) ?? key;
}

/**
 * Fills the placeholders of a text.
 *
 * @param text - The text, e.g. `ab {min} Jahren`.
 * @param values - The value for each placeholder.
 * @returns The text with the values. A placeholder without a value stays.
 */
export function fillText(text: string, values: Readonly<Record<string, number | string>>): string {
	return text.replaceAll(/\{(?<name>\w+)\}/gu, (match, name: string) =>
		String(values[name] ?? match),
	);
}

/**
 * Reads the locale from the first segment of a pathname.
 *
 * @param pathname - The pathname of a URL, e.g. `/en/teams`.
 * @returns The locale in the path, or the default locale for an unprefixed path.
 */
export function getLocaleFromPathname(pathname: string): Locale {
	const [, first] = pathname.split('/');

	return isLocale(first) && first !== defaultLocale ? first : defaultLocale;
}

/**
 * Builds the path of a page in a locale: no prefix for the default locale, `/<locale>` otherwise.
 *
 * @param path - The path of the page, with or without a locale prefix.
 * @param locale - The locale to link to.
 * @returns The path of the same page in `locale`.
 */
export function getLocalizedPath(path: string, locale: Locale): string {
	const segments = path.split('/').filter(Boolean);
	const [first] = segments;
	const rest = isLocale(first) ? segments.slice(1) : segments;
	const prefix = locale === defaultLocale ? [] : [locale];

	return `/${[...prefix, ...rest].join('/')}`;
}
