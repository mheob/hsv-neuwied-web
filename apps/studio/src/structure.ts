import { CheckmarkCircleIcon } from '@sanity/icons/CheckmarkCircle';
import type { StructureResolver } from 'sanity/structure';

import { apiVersion } from './project.ts';
import { reviewedTypes } from './schema-types.ts';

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
			S.documentTypeListItem('person').title('Personen'),
			S.documentTypeListItem('role').title('Vereinsrollen'),
			S.divider(),
			S.documentTypeListItem('page').title('Seiten'),
			S.documentTypeListItem('download').title('Downloads'),
		]);
