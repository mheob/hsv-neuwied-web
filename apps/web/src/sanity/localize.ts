import { defaultLocale, type Locale } from '../i18n/config.ts';

/** A value with one entry per language, as Sanity stores it. */
export type Localized<T> = Partial<Record<Locale, T | null>>;

/**
 * Picks the language of the page. A missing translation falls back to German.
 *
 * @param value - The content of the field.
 * @param locale - The locale of the current page.
 * @returns The content in the locale, or `undefined` if the field is empty.
 */
export function localize<T>(value: Localized<T> | null | undefined, locale: Locale): T | undefined {
	return value?.[locale] ?? value?.[defaultLocale] ?? undefined;
}
