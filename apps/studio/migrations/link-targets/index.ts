// oxlint-disable no-underscore-dangle -- the ids of Sanity documents
import { at, defineMigration, patch, set } from 'sanity/migrate';

import { convertLinks, type LinkTarget } from '../../src/lib/link-targets.ts';

/** Run only once the website that reads the new fields is deployed. */
export default defineMigration({
	async *migrate(documents, context) {
		const targets = await context.client.fetch<LinkTarget[]>(
			'*[_type in ["page", "group", "department", "newsArticle"] && !(_id in path("drafts.**"))]{ _id, _type, "slug": slug.current }',
		);
		for await (const document of documents()) {
			const { changes, unresolved } = convertLinks(document, targets);
			for (const href of unresolved) {
				console.warn(`${document._id}: no page at ${href}, link left unchanged`);
			}
			const patches = Object.entries(changes).map(([field, value]) => at(field, set(value)));
			if (patches.length > 0) {
				yield patch(document._id, patches);
			}
		}
	},
	title: 'Point the links of formatted texts to their pages',
});
