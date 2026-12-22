export interface Language {
	id: 'de' | 'en';
	/** Whether editors see the field. A hidden language is part of the schema all the same. */
	isVisible: boolean;
	title: string;
}

/**
 * The languages of the content, the same as `locales` in `apps/web/src/i18n/config.ts`. English
 * exists in the schema from the start; set `isVisible` once the site gets English content.
 */
export const languages: readonly Language[] = [
	{ id: 'de', isVisible: true, title: 'Deutsch' },
	{ id: 'en', isVisible: false, title: 'Englisch' },
];

/** With a single visible language the editor sees one plain field without a language label. */
export const hasLanguageLabels = languages.filter(({ isVisible }) => isVisible).length > 1;
