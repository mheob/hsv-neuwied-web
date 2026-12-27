// oxlint-disable no-underscore-dangle -- the ids of Sanity documents

interface Reference {
	_ref: string;
	_type: 'reference';
}

interface Text {
	_type: 'localeString';
	de: string;
}

export interface OldRole {
	_id: string;
	area?: string;
	description?: object;
	email?: string;
	sortOrder?: number;
	title: Text;
}

export interface OldPerson {
	_id: string;
	name?: string;
	roles?: { _ref: string }[] | null;
}

interface Assignment {
	_key: string;
	_type: 'assignment';
	activity: Reference;
	note?: Text;
	ressort: Reference;
}

export interface Plan {
	activities: { _id: string; _type: 'activity'; sortOrder: number; title: Text }[];
	persons: { assignments: Assignment[]; id: string }[];
	ressorts: (Omit<OldRole, '_id'> & { _id: string; _type: 'ressort' })[];
}

const text = (de: string): Text => ({ _type: 'localeString', de });
const reference = (_ref: string): Reference => ({ _ref, _type: 'reference' });

const activities = [
	['lead', 'Leitung'],
	['deputy', 'Stellvertretung'],
	['member', 'Mitarbeit'],
	['assessor', 'Beisitz'],
] as const;

type ActivityName = (typeof activities)[number][0];

/** The roles that were an activity and a ressort in one, or need a new name. */
const changes: Record<string, { area?: string; id: string; sortOrder?: number; title?: string }> = {
	'role-assessors': { id: 'board', title: 'Vorstand' },
	'role-chair': { area: 'executive', id: 'chairmanship', title: 'Vorsitz' },
	// The second chair joins the ressort of the first one
	'role-deputy': { id: 'chairmanship' },
	'role-sports-director': { id: 'sport', title: 'Sport' },
	'role-treasurer': { area: 'executive', id: 'finance', title: 'Finanzen' },
};

const activityOfRole: Record<string, ActivityName> = {
	'role-assessors': 'assessor',
	'role-chair': 'lead',
	'role-deputy': 'deputy',
	'role-sports-director': 'lead',
	'role-treasurer': 'lead',
};

/** What only one person does in a role, by the name of the person. */
const personal: Record<string, { activity: ActivityName; note?: string }> = {
	'Alexander Hammes role-youth-football': { activity: 'lead', note: 'C- bis G-Jugend' },
};

const toRessortId = (roleId: string): string =>
	`ressort-${changes[roleId]?.id ?? roleId.replace(/^role-/u, '')}`;

/**
 * Works out the ressorts, activities and assignments that replace the roles.
 *
 * @param roles - The published roles, in their order.
 * @param persons - The published persons with their roles.
 * @returns What has to be written.
 * @throws If there is a draft, because it would be lost.
 */
export function planRessorts(roles: OldRole[], persons: OldPerson[]): Plan {
	if ([...roles, ...persons].some(({ _id }) => _id.startsWith('drafts.'))) {
		throw new Error('Publish or discard all drafts of roles and persons first.');
	}

	const ressorts = roles
		.filter(({ _id }) => _id !== 'role-deputy')
		.map(({ _id, area, description, email, sortOrder, title }) => ({
			_id: toRessortId(_id),
			_type: 'ressort' as const,
			area: changes[_id]?.area ?? area,
			...(description ? { description } : {}),
			...(email ? { email } : {}),
			...(sortOrder ? { sortOrder } : {}),
			title: changes[_id]?.title === undefined ? title : text(changes[_id].title),
		}));

	return {
		activities: activities.map(([name, title], index) => ({
			_id: `activity-${name}`,
			_type: 'activity',
			sortOrder: index + 1,
			title: text(title),
		})),
		persons: persons.flatMap(({ _id, name, roles: held }) => {
			const assignments = (held ?? []).map(({ _ref }): Assignment => {
				const own = personal[`${name} ${_ref}`];
				const activity = own?.activity ?? activityOfRole[_ref] ?? 'member';

				return {
					_key: _ref,
					_type: 'assignment',
					activity: reference(`activity-${activity}`),
					...(own?.note === undefined ? {} : { note: text(own.note) }),
					ressort: reference(toRessortId(_ref)),
				};
			});

			return assignments.length === 0 ? [] : [{ assignments, id: _id }];
		}),
		ressorts,
	};
}
