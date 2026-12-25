import type { ApplicationCoachesQueryResult } from '#/sanity/types.generated.ts';

/** Teams and groups for the tests, one of them without an address. */
export const coaches: ApplicationCoachesQueryResult = [
	{
		ageClass: 'E',
		department: 'fussball',
		email: 'ejugend@hsv-neuwied.de',
		id: 'e',
		kind: 'youthTeam',
		maxAge: null,
		minAge: null,
		slug: 'e-jugend',
		title: { _type: 'localeString', de: 'E-Jugend' },
	},
	{
		ageClass: null,
		department: 'fussball',
		email: null,
		id: 'alte-herren',
		kind: 'seniorTeam',
		maxAge: null,
		minAge: 32,
		slug: 'alte-herren',
		title: { _type: 'localeString', de: 'Alte Herren' },
	},
	{
		ageClass: null,
		department: 'danceaerobic',
		email: 'tanz@hsv-neuwied.de',
		id: 'tanz',
		kind: 'course',
		maxAge: null,
		minAge: 16,
		slug: 'danceaerobic',
		title: { _type: 'localeString', de: 'Danceaerobic' },
	},
];
