import { describe, expect, it } from 'vite-plus/test';

import { convertLink, convertLinks } from './link-targets.ts';

const documents = [
	{ _id: 'privacyPage', _type: 'page', slug: 'datenschutz' },
	{ _id: 'group-kinderturnen', _type: 'group', slug: 'kinderturnen' },
	{ _id: 'department-turnen', _type: 'department', slug: 'turnen' },
	{ _id: 'news-sommerfest', _type: 'newsArticle', slug: 'sommerfest' },
];

function old(href: string): { _key: string; _type: 'link'; href: string } {
	return { _key: 'k', _type: 'link', href };
}

function internal(id: string, anchor?: string): object {
	return {
		_key: 'k',
		_type: 'link',
		...(anchor === undefined ? {} : { anchor }),
		kind: 'internal',
		page: { _ref: id, _type: 'reference', _weak: true },
	};
}

describe('a link with an address as text', () => {
	it.each([
		['/', 'homePage', undefined],
		['/#finder', 'homePage', 'finder'],
		['/mitglied-werden', 'membershipPage', undefined],
		['/angebote/trainingsplan', 'trainingPlanPage', undefined],
		['/angebote/kinderturnen', 'group-kinderturnen', undefined],
		['/angebote#turnen', 'department-turnen', undefined],
		['/aktuelles/sommerfest', 'news-sommerfest', undefined],
		['/datenschutz', 'privacyPage', undefined],
		['/datenschutz#rechte', 'privacyPage', 'rechte'],
	])('turns %s into a link to the page', (href, id, anchor) => {
		expect(convertLink(old(href), documents)).toEqual(internal(id, anchor));
	});

	it.each(['https://www.sanity.io', 'mailto:info@hsv-neuwied.de', 'tel:+492631000'])(
		'keeps %s as another address',
		(href) => {
			expect(convertLink(old(href), documents)).toEqual({
				_key: 'k',
				_type: 'link',
				kind: 'external',
				url: href,
			});
		},
	);

	it('stays when its page is unknown', () => {
		expect(convertLink(old('/gibt-es-nicht'), documents)).toBeUndefined();
	});

	it('is found anywhere in a document', () => {
		const block = { _key: 'b', _type: 'block', markDefs: [old('/datenschutz'), old('/fehlt')] };
		const document = {
			_id: 'x',
			_type: 'page',
			questions: [{ _key: 'q', answer: { de: [block] } }],
		};

		expect(convertLinks(document, documents)).toEqual({
			changes: {
				questions: [
					{
						_key: 'q',
						answer: { de: [{ ...block, markDefs: [internal('privacyPage'), old('/fehlt')] }] },
					},
				],
			},
			unresolved: ['/fehlt'],
		});
	});

	it('leaves a document with nothing to change alone', () => {
		expect(convertLinks({ _id: 'x', _type: 'page', title: 'A' }, documents)).toEqual({
			changes: {},
			unresolved: [],
		});
	});
});
