import { sitePages, type SitePageId } from '@hsv-web/shared';
import type { DocumentActionComponent, TemplateItem } from 'sanity';

export interface Singleton {
	/** The fixed id of the document. */
	id: string;
	title: string;
	type: string;
}

const ownTypes = new Set<SitePageId>([
	'applicationPage',
	'clubPage',
	'contactPage',
	'homePage',
	'membershipPage',
	'offersPage',
	'uploadPage',
]);

/** The pages with a fixed address. Most of them share one type. */
export const pageSingletons: Singleton[] = [
	...sitePages.map(({ id, title }) => ({
		id,
		title,
		type: ownTypes.has(id) ? id : 'sectionPage',
	})),
	// Has no address: the website shows it at every address without a page.
	{ id: 'notFoundPage', title: 'Fehlerseite (404)', type: 'notFoundPage' },
];

/** The parts of the site that surround every page. */
export const frameSingletons: Singleton[] = [
	{ id: 'navigation', title: 'Kopfzeile', type: 'navigation' },
	{ id: 'footer', title: 'Fußzeile', type: 'footer' },
];

const singletonTypes = new Set([...pageSingletons, ...frameSingletons].map(({ type }) => type));

// Tags and folders are managed in the media library, which brings these types with it
const hiddenTemplates = new Set([...singletonTypes, 'media.folder', 'media.tag']);

const blockedActions = new Set(['delete', 'duplicate', 'unpublish']);

/**
 * Keeps editors from deleting, unpublishing or copying a document the site needs exactly once.
 *
 * @param actions - The actions of the document.
 * @param schemaType - The type of the document.
 * @returns The actions that remain.
 */
export function filterActions(
	actions: DocumentActionComponent[],
	schemaType: string,
): DocumentActionComponent[] {
	return singletonTypes.has(schemaType)
		? actions.filter(({ action }) => action === undefined || !blockedActions.has(action))
		: actions;
}

/**
 * Leaves media tags, media folders and the documents that exist exactly once out of every „Neu erstellen“ menu.
 *
 * @param options - The offered templates.
 * @returns The templates that remain.
 */
export function filterNewDocuments(options: TemplateItem[]): TemplateItem[] {
	return options.filter(({ templateId }) => !hiddenTemplates.has(templateId));
}
