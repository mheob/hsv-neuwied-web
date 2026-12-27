// oxlint-disable no-underscore-dangle -- the ids of Sanity documents

const draftPrefix = /^drafts\./u;

export interface RoleReference {
	_key: string;
	_ref: string;
	_type: 'reference';
}

export interface OldRole {
	_id: string;
	persons?: { _ref: string }[];
}

export interface PersonDocument {
	_id: string;
	/** GROQ answers `null` for a missing field. */
	roles?: RoleReference[] | null;
}

export interface Assignment {
	/** The document of the person, draft or published. */
	id: string;
	roles: RoleReference[];
}

const toPublishedId = (id: string): string => id.replace(draftPrefix, '');

/**
 * Works out the roles each person needs from the old lists of the roles. A published person follows
 * the published roles, a draft follows the drafts of the roles.
 *
 * @param roles - All versions of all roles, still with `persons`.
 * @param persons - All versions of all persons.
 * @returns The persons whose field `roles` has to change.
 */
export function planAssignments(roles: OldRole[], persons: PersonDocument[]): Assignment[] {
	const published = roles.filter(({ _id }) => !_id.startsWith('drafts.'));
	const drafts = new Map(
		roles
			.filter(({ _id }) => _id.startsWith('drafts.'))
			.map((role) => [toPublishedId(role._id), role]),
	);
	const newest = published.map((role) => drafts.get(role._id) ?? role);

	return persons.flatMap(({ _id, roles: current }) => {
		const own = current ?? [];
		const personId = toPublishedId(_id);
		const added = (_id === personId ? published : newest)
			.filter((role) => (role.persons ?? []).some(({ _ref }) => _ref === personId))
			.map((role) => toPublishedId(role._id))
			.filter((roleId) => own.every(({ _ref }) => _ref !== roleId))
			.map((roleId): RoleReference => ({ _key: roleId, _ref: roleId, _type: 'reference' }));

		return added.length === 0 ? [] : [{ id: _id, roles: [...own, ...added] }];
	});
}
