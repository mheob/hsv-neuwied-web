import { describe, expect, it } from 'vite-plus/test';

import { course, department, youthTeam } from '#/offers.samples.ts';

import { getOfferNode } from './offer-node.ts';

const page = { description: undefined, locale: 'de' as const, path: '/x', siteName: 'HSV Neuwied' };

describe('the entry of a profile', () => {
	it('is a team for a youth team', () => {
		expect(getOfferNode(youthTeam, department, page)).toMatchObject({ '@type': 'SportsTeam' });
	});

	it('is a service for a course', () => {
		expect(getOfferNode(course, department, page)).toMatchObject({ '@type': 'Service' });
	});
});
