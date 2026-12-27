// oxlint-disable no-underscore-dangle -- the ids of Sanity documents

const draftPrefix = /^drafts\./u;

/** One version of a person, draft or published, and whether it has the ressort. */
export interface PersonVersion {
	_id: string;
	holds: boolean;
	name: string | null;
}

export interface RessortHolder {
	id: string;
	name: string;
	/** `added` and `removed` are not on the website yet: the person still has to be published. */
	state: 'added' | 'published' | 'removed';
}

/**
 * Puts the drafts and published versions of all persons together to the list of who holds a ressort.
 *
 * @param versions - Every version of every person.
 * @returns The holders, sorted by name.
 */
export function getRessortHolders(versions: PersonVersion[]): RessortHolder[] {
	const byId = new Map<string, { draft?: PersonVersion; published?: PersonVersion }>();
	for (const version of versions) {
		const id = version._id.replace(draftPrefix, '');
		const kind = id === version._id ? 'published' : 'draft';
		byId.set(id, { ...byId.get(id), [kind]: version });
	}

	return [...byId]
		.flatMap(([id, { draft, published }]): RessortHolder[] => {
			const isLive = published?.holds === true;
			const willHold = (draft ?? published)?.holds === true;
			if (!isLive && !willHold) {
				return [];
			}
			const name = (draft ?? published)?.name ?? 'Ohne Namen';
			const changed = isLive ? 'removed' : 'added';

			return [{ id, name, state: isLive === willHold ? 'published' : changed }];
		})
		.toSorted((a, b) => a.name.localeCompare(b.name, 'de'));
}
