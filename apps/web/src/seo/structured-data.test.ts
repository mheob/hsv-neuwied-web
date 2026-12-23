import { describe, expect, it } from 'vite-plus/test';

import {
	getBreadcrumbNode,
	getClubNode,
	getCourseNode,
	getNewsArticleNode,
	getSocialProfiles,
	getTeamNode,
	serializeGraph,
} from './structured-data.ts';

const place = {
	city: 'Neuwied',
	postalCode: '56564',
	street: 'Andernacher Straße',
	title: 'Raiffeisenstadion',
};

describe('the club', () => {
	it('has one fixed id and names what is known', () => {
		const node = getClubNode({
			city: 'Neuwied',
			foundingYear: 2014,
			name: 'Heimatsportverein Neuwied 2014 e. V.',
			postOfficeBox: '170107',
			postalCode: '56536',
			profiles: ['https://www.instagram.com/hsvneuwied'],
			shortName: 'HSV Neuwied',
		});

		expect(node).toMatchObject({
			'@id': 'https://hsv-neuwied.de/#verein',
			address: { addressCountry: 'DE', postOfficeBoxNumber: '170107' },
			alternateName: 'HSV Neuwied',
			foundingDate: '2014',
		});
		expect(node).not.toHaveProperty('email');
	});

	it('leaves out an address nobody entered', () => {
		const node = getClubNode({ name: 'Verein', profiles: [], shortName: 'V' });

		expect(node).not.toHaveProperty('address');
		expect(node).not.toHaveProperty('sameAs');
	});

	it('counts only social media channels, each once', () => {
		expect(
			getSocialProfiles([
				'https://www.youtube.com/@verein',
				'https://www.youtube.com/@verein',
				'https://www.neuwied.de/',
				'mailto:info@hsv-neuwied.de',
			]),
		).toEqual(['https://www.youtube.com/@verein']);
	});
});

describe('breadcrumbs', () => {
	it('start at the home page and count from one', () => {
		expect(getBreadcrumbNode('HSV Neuwied', [{ name: 'Verein', path: '/verein/' }])).toEqual({
			'@type': 'BreadcrumbList',
			itemListElement: [
				{ '@type': 'ListItem', item: 'https://hsv-neuwied.de/', name: 'HSV Neuwied', position: 1 },
				{
					'@type': 'ListItem',
					item: 'https://hsv-neuwied.de/verein',
					name: 'Verein',
					position: 2,
				},
			],
		});
	});
});

describe('offers', () => {
	const offer = { name: 'X', path: '/angebote/x', places: [place, place], sport: 'Fußball' };

	it('name each training place of a team once and no person', () => {
		const node = getTeamNode(offer, 'HSV Neuwied');

		expect(node.location).toHaveLength(1);
		expect(JSON.stringify(node)).not.toContain('Person');
	});

	it('name the ages of a course', () => {
		const node = getCourseNode({ ...offer, maxAge: 6, minAge: 4 }, 'HSV Neuwied');

		expect(node.audience).toEqual({
			'@type': 'PeopleAudience',
			suggestedMaxAge: 6,
			suggestedMinAge: 4,
		});
	});
});

describe('messages', () => {
	it('name the club as author', () => {
		const node = getNewsArticleNode(
			{ headline: 'Sieg', path: '/aktuelles/sieg', publishedAt: '2026-01-02T10:00:00Z' },
			'HSV Neuwied',
		);

		expect(node.author).toMatchObject({ '@type': 'SportsOrganization' });
		expect(node).not.toHaveProperty('image');
	});
});

describe('the script', () => {
	it('cannot be ended by a text', () => {
		const json = serializeGraph([{ name: '</script><b>' }]);

		expect(json).not.toContain('</script>');
		expect(JSON.parse(json)).toMatchObject({ '@graph': [{ name: '</script><b>' }] });
	});
});
