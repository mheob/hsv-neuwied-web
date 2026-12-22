/**
 * The German texts that are part of the code: names for screen readers, form labels and messages.
 * Everything else comes from Sanity. They are the source of truth: other locales are typed against this shape.
 */
export const de = {
	footer: {
		logoAlt: 'Wappen des HSV Neuwied',
	},
	header: {
		language: 'Sprache',
		mainNavigation: 'Hauptmenü',
		menu: 'Menü',
		skipToContent: 'Zum Inhalt springen',
		wordMarkName: 'Neuwied 2014 e. V.',
		wordMarkPrefix: 'Heimatsportverein',
	},
	meta: {
		siteName: 'Heimatsportverein Neuwied 2014',
	},
	theme: {
		dark: 'Dunkel',
		legend: 'Farbschema',
		light: 'Hell',
		system: 'System',
	},
} as const;
