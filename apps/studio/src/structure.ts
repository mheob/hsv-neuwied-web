import { apiVersion } from '@hsv-web/shared';
import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle';
import { CogIcon } from '@sanity/icons/Cog';
import { DashboardIcon } from '@sanity/icons/Dashboard';
import { EditIcon } from '@sanity/icons/Edit';
import { UsersIcon } from '@sanity/icons/Users';
import type { ListBuilder, StructureBuilder, StructureResolver } from 'sanity/structure';

import { frameSingletons, pageSingletons, type Singleton } from './lib/singletons.ts';
import { reviewedTypes } from './schema-types.ts';

/**
 * Opens documents that exist exactly once directly, without a list to create more of them.
 *
 * @param S - The structure builder.
 * @param title - The title of the list.
 * @param singletons - The documents.
 * @returns The list.
 */
function listSingletons(S: StructureBuilder, title: string, singletons: Singleton[]): ListBuilder {
	const items = singletons.map(({ id, title: name, type }) => {
		const form = S.document().schemaType(type).documentId(id).title(name);
		return S.listItem().id(id).title(name).schemaType(type).child(form);
	});

	return S.list().title(title).items(items);
}

// The content list of the Studio, in the order the editorial team needs it.
export const structure: StructureResolver = (S) =>
	S.list()
		.title('Inhalte')
		.items([
			S.listItem()
				.id('review')
				.title('Wartet auf Freigabe')
				.icon(CheckmarkCircleIcon)
				.child(
					S.documentList()
						.title('Wartet auf Freigabe')
						.apiVersion(apiVersion)
						.filter('_type in $types && defined(review.requestedBy) && !defined(review.approvedBy)')
						.params({ types: reviewedTypes }),
				),
			S.divider(),
			S.documentTypeListItem('newsArticle').title('Aktuelles'),
			S.documentTypeListItem('partner').title('Partner'),
			S.divider(),
			S.documentTypeListItem('department').title('Abteilungen'),
			S.documentTypeListItem('group').title('Mannschaften und Gruppen'),
			S.documentTypeListItem('venue').title('Sportstätten'),
			S.divider(),
			S.listItem()
				.id('people')
				.title('Personen')
				.icon(UsersIcon)
				.child(
					S.list()
						.title('Personen')
						.items([
							S.documentTypeListItem('person').title('Ansprechpersonen'),
							S.listItem()
								.id('authors')
								.title('Autoren')
								.icon(EditIcon)
								.child(
									S.documentList()
										.title('Autoren')
										.apiVersion(apiVersion)
										.schemaType('person')
										.filter('_type == "person" && isAuthor == true')
										.initialValueTemplates([]),
								),
							S.documentTypeListItem('activity').title('Tätigkeiten'),
						]),
				),
			S.documentTypeListItem('ressort').title('Ressorts'),
			S.divider(),
			S.listItem()
				.id('sitePages')
				.title('Startseite und Hauptseiten')
				.icon(DashboardIcon)
				.child(listSingletons(S, 'Startseite und Hauptseiten', pageSingletons)),
			S.documentTypeListItem('page').title('Weitere Seiten'),
			S.documentTypeListItem('download').title('Downloads'),
			S.divider(),
			S.listItem()
				.id('frame')
				.title('Kopf- und Fußzeile')
				.icon(CogIcon)
				.child(listSingletons(S, 'Kopf- und Fußzeile', frameSingletons)),
		]);
