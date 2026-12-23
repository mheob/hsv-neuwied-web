import { defineField, defineType } from 'sanity';

/** About the length search results show before they cut a text off. */
const maxTitleLength = 45;
/** The home page has no suffix, so more fits. */
const maxHomeTitleLength = 60;
const maxDescriptionLength = 160;

/**
 * Warns when the German text is longer than search results show.
 *
 * @param max - The number of characters that fit.
 * @returns The validator for `Rule.custom`.
 */
export function fitsInSearchResults(max: number): (value: unknown) => string | true {
	return (value) => {
		const german =
			typeof value === 'object' && value !== null && 'de' in value && typeof value.de === 'string'
				? value.de
				: '';

		return german.length <= max
			? true
			: `Suchmaschinen kürzen diesen Text. Empfohlen sind höchstens ${max} Zeichen, es sind ${german.length}.`;
	};
}

/** What search engines show for a page, when its name and its short text are not enough. */
export const search = defineType({
	fields: [
		defineField({
			description: `Ersetzt den Seitennamen im Titel, dahinter steht immer „· HSV Neuwied“. Auf der Startseite ist es der ganze Titel. Höchstens ${maxTitleLength} Zeichen, auf der Startseite ${maxHomeTitleLength}. Leer lassen, wenn der Name reicht.`,
			name: 'title',
			title: 'Titel für Suchmaschinen',
			type: 'localeString',
			validation: (rule) => rule.custom(fitsInSearchResults(maxHomeTitleLength)).warning(),
		}),
		defineField({
			description: `Höchstens ${maxDescriptionLength} Zeichen. Leer lassen für den Kurztext, bei Jugendmannschaften für einen Satz aus Jahrgängen und Training.`,
			name: 'description',
			title: 'Beschreibung für Suchmaschinen',
			type: 'localeText',
			validation: (rule) => rule.custom(fitsInSearchResults(maxDescriptionLength)).warning(),
		}),
	],
	name: 'search',
	title: 'Suchmaschinen',
	type: 'object',
});
