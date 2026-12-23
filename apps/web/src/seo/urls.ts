import { defaultLocale, type Locale } from '#/i18n/config.ts';
import { getLocalizedPath } from '#/i18n/utils.ts';

/**
 * Builds the address a page names as its own: on the domain of the club and without a trailing
 * slash, however it was requested.
 *
 * @param pathname - The path of the page.
 * @param site - The address of the website.
 * @returns The absolute URL.
 */
export function getCanonicalUrl(pathname: string, site: URL | string): string {
	// A build asks for `/verein/`, the root keeps its slash.
	const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

	return new URL(path, site).href;
}

export interface AlternateUrl {
	href: string;
	hreflang: string;
}

/**
 * Lists the addresses of a page in all its languages for `hreflang`.
 *
 * @param pathname - The path of the page in any of its languages.
 * @param locales - The languages the page exists in.
 * @param site - The address of the website.
 * @returns One entry per language and `x-default`, or none if the page has a single language.
 */
export function getAlternateUrls(
	pathname: string,
	locales: readonly Locale[],
	site: URL | string,
): AlternateUrl[] {
	if (locales.length < 2) {
		return [];
	}

	const getUrl = (locale: Locale): string =>
		getCanonicalUrl(getLocalizedPath(pathname, locale), site);

	return [
		...locales.map((locale) => ({ href: getUrl(locale), hreflang: locale })),
		{ href: getUrl(defaultLocale), hreflang: 'x-default' },
	];
}
