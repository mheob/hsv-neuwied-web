/**
 * The German texts that are part of the code: names for screen readers, form labels, messages and the
 * wording of computed values such as birth years.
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
	news: {
		all: 'Alle Meldungen',
		breadcrumbs: 'Brotkrumen',
		empty: 'Zurzeit gibt es keine Meldungen.',
		listHeading: 'Meldungen',
	},
	offers: {
		ageAtLeast: 'ab {min} Jahren',
		ageAtMost: 'bis {max} Jahre',
		ageExactly: '{min} Jahre',
		ageRange: '{min} bis {max} Jahre',
		birthYearsOpen: '{oldest} und jünger',
		birthYearsRange: '{oldest} und {youngest}',
		breadcrumbs: 'Brotkrumen',
		moreOffers: 'Weitere Angebote',
		time: '{start}–{end} Uhr',
	},
	partners: {
		mainList: 'Hauptpartner',
		otherList: 'Weitere Partner',
		singleList: 'Unsere Partner',
	},
	theme: {
		dark: 'Dunkel',
		legend: 'Farbschema',
		light: 'Hell',
		system: 'System',
	},
	weekdays: {
		friday: 'Freitag',
		monday: 'Montag',
		saturday: 'Samstag',
		sunday: 'Sonntag',
		thursday: 'Donnerstag',
		tuesday: 'Dienstag',
		wednesday: 'Mittwoch',
	},
} as const;
