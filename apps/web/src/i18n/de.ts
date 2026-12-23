/**
 * The German texts that are part of the code: names for screen readers, form labels, messages and the
 * wording of computed values such as birth years.
 * Everything else comes from Sanity. They are the source of truth: other locales are typed against this shape.
 */
export const de = {
	contact: {
		birthYear: 'Jahrgang des Kindes',
		birthYearError: 'Bitte gib den Jahrgang mit vier Ziffern an, zum Beispiel 2017.',
		birthYearHint: 'Vier Ziffern, zum Beispiel 2017',
		email: 'E-Mail',
		emailError: 'Bitte gib eine E-Mail-Adresse an, zum Beispiel name@example.org.',
		failed:
			'Das hat leider nicht geklappt. Bitte prüfe deine Angaben und versuch es in ein paar Minuten noch einmal.',
		message: 'Nachricht',
		messageError: 'Bitte schreib uns, worum es geht.',
		name: 'Dein Name',
		nameError: 'Bitte gib deinen Namen an.',
		phone: 'Telefon (freiwillig)',
		sending: 'Wird gesendet …',
		topic: 'Worum geht es?',
		topicError: 'Bitte wähle ein Thema aus.',
		topicPlaceholder: 'Bitte wählen',
		trap: 'Dieses Feld bitte leer lassen',
	},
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
		homeTitle: 'HSV Neuwied: Fußball, Kinderturnen, Danceaerobic in Neuwied',
		siteName: 'HSV Neuwied',
		youthBirthYears: 'Jahrgänge {oldest} und {youngest}',
		youthBirthYearsOpen: 'Jahrgang {oldest} und jünger',
		youthDescription: '{team} {sport} beim HSV Neuwied, {years}.',
		youthTraining: 'Training {days}: {venues} in {town}.',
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
		finderResult: 'Passende Angebote: {count}',
		moreOffers: 'Weitere Angebote',
		// A word joiner and a no-break space: the time never breaks, only the line after the day.
		time: '{start}–\u2060{end}\u00A0Uhr',
	},
	trainingPlan: {
		allDepartments: 'Alle',
		filter: 'Nach Abteilung filtern',
		result: 'Angezeigte Trainingszeiten: {count}',
		today: 'Heute',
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
