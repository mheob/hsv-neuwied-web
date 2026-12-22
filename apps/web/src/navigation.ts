import type { FooterColumn, FooterLink, NavigationItem } from '@hsv-web/ui';

import type { Locale } from './i18n/config.ts';
import type { TranslationKey } from './i18n/types.ts';
import { getLocalizedPath, useTranslations } from './i18n/utils.ts';

/** The main menu of the confirmed sitemap. The pages follow with the core pages (#5). */
const mainPages = [
	{ key: 'navigation.offers', path: '/angebote' },
	{ key: 'navigation.membership', path: '/mitglied-werden' },
	{ key: 'navigation.news', path: '/aktuelles' },
	{ key: 'navigation.club', path: '/verein' },
	{ key: 'navigation.partners', path: '/partner' },
	{ key: 'navigation.contact', path: '/kontakt' },
] as const satisfies { key: TranslationKey; path: string }[];

/** The page about trial training is a section of the membership page. */
const trialPath = '/mitglied-werden#probetraining';

const contactEmail = 'verwaltung@hsv-neuwied.de';

/** The channels of the club. */
const socialChannels: FooterLink[] = [
	{ href: 'https://www.instagram.com/hsvneuwied', isExternal: true, label: 'Instagram' },
	{ href: 'https://www.facebook.com/haesvauseit2014', isExternal: true, label: 'Facebook' },
	{
		href: 'https://www.youtube.com/@heimatsportvereinneuwied7445',
		isExternal: true,
		label: 'YouTube',
	},
];

/**
 * Builds the main navigation and marks the page the visitor is on. A page below an entry, e.g. a
 * team below the offers, marks that entry.
 *
 * @param pathname - The pathname of the current page.
 * @param locale - The locale of the current page.
 * @returns The entries for the header.
 */
export function getMainNavigation(pathname: string, locale: Locale): NavigationItem[] {
	const t = useTranslations(locale);

	return mainPages.map(({ key, path }) => {
		const href = getLocalizedPath(path, locale);
		return {
			href,
			isCurrent: pathname === href || pathname.startsWith(`${href}/`),
			label: t(key),
		};
	});
}

/**
 * Builds the link of the „Probetraining“ button.
 *
 * @param locale - The locale of the current page.
 * @returns The target and the label.
 */
export function getTrialAction(locale: Locale): { href: string; label: string } {
	return {
		href: getLocalizedPath(trialPath, locale),
		label: useTranslations(locale)('header.trial'),
	};
}

/**
 * Builds the link groups of the footer.
 *
 * @param locale - The locale of the current page.
 * @returns The groups in reading order.
 */
export function getFooterColumns(locale: Locale): FooterColumn[] {
	const t = useTranslations(locale);

	return [
		{
			links: [
				{ href: `mailto:${contactEmail}`, label: contactEmail },
				{ href: getLocalizedPath('/kontakt', locale), label: t('footer.contactForm') },
			],
			title: t('footer.contact'),
		},
		{ links: socialChannels, title: t('footer.social') },
		{
			links: [
				{ href: getLocalizedPath('/impressum', locale), label: t('footer.imprint') },
				{ href: getLocalizedPath('/datenschutz', locale), label: t('footer.privacy') },
			],
			title: t('footer.more'),
		},
	];
}
