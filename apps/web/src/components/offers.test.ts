import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import { course, department, offersPage, youthTeam } from '../offers.samples.ts';
import { GroupProfile, type GroupProfileProps } from './group-profile.tsx';
import { OffersOverview } from './offers-overview.tsx';

const date = new Date('2027-01-01T12:00:00+01:00');

function renderProfile(props: Partial<GroupProfileProps> = {}): string {
	return renderToStaticMarkup(
		createElement(GroupProfile, {
			date,
			department,
			group: youthTeam,
			locale: 'de',
			page: offersPage,
			...props,
		}),
	);
}

const formattedText = {
	de: [
		{
			_key: 'a',
			_type: 'block' as const,
			children: [{ _key: 'b', _type: 'span' as const, text: 'Mehr dazu.' }],
		},
	],
	en: null,
};

describe(OffersOverview, () => {
	const html = renderToStaticMarkup(
		createElement(OffersOverview, {
			date,
			departments: [department, { ...department, groups: [], id: 'x', slug: 'leer' }],
			locale: 'de',
			page: offersPage,
		}),
	);

	it('has a section to jump to for each department, also without groups', () => {
		expect(html).toMatch(/<section aria-labelledby="jugend-titel"[^>]*id="jugend"/u);
		expect(html).toContain('id="leer"');
	});

	it('links every offer and tells who it is for', () => {
		expect(html).toContain('href="/angebote/e-jugend"');
		expect(html).toContain('Jahrgänge: 2016 und 2017');
		expect(html).toContain('href="/angebote/turnkloetzchen"');
		expect(html).toContain('Alter: 3 bis 6 Jahre');
	});

	it('shows the text and the questions only when there are some', () => {
		const question = { _type: 'localeString', de: 'Darf ich?' } as const;
		const page = {
			...offersPage,
			body: formattedText,
			questions: [{ _key: 'a', answer: formattedText, question }],
		};
		const full = renderToStaticMarkup(
			createElement(OffersOverview, { date, departments: [], locale: 'de', page }),
		);

		expect(full.match(/Mehr dazu\./gu)).toHaveLength(2);
		expect(full).toMatch(/Häufige Fragen<\/h2>.*Darf ich\?/u);
		expect(html).not.toContain('Häufige Fragen');
	});
});

describe(GroupProfile, () => {
	it('leads back to the overview and the department', () => {
		const html = renderProfile();

		expect(html).toContain('href="/angebote"');
		expect(html).toContain('href="/angebote#jugend"');
	});

	it('uses the address of the group for a person without one', () => {
		expect(renderProfile()).toContain('mailto:e-jugend@hsv-neuwied.de');
	});

	it('shows a contact form next to the contact persons', () => {
		const html = renderProfile({ children: 'Formular', hasForm: true });

		expect(html).toMatch(/lg:grid-cols-\[1fr_1\.6fr\].*Ansprechpersonen.*Formular/u);
		expect(renderProfile()).not.toContain('lg:grid-cols-[1fr_1.6fr]');
	});

	it('shows the second button once its page is published', () => {
		const profileButton = {
			_key: null,
			anchor: null,
			kind: 'internal',
			label: { _type: 'localeString', de: 'Mitglied werden' },
			page: null,
			url: null,
		} as const;
		const page = { id: 'membershipPage', slug: null, type: 'membershipPage' } as const;

		expect(renderProfile({ page: { ...offersPage, profileButton } })).not.toContain(
			'Mitglied werden',
		);
		expect(
			renderProfile({ page: { ...offersPage, profileButton: { ...profileButton, page } } }),
		).toContain('href="/mitglied-werden"');
	});

	it('shows the description', () => {
		expect(renderProfile({ group: { ...youthTeam, description: formattedText } })).toContain(
			'Mehr dazu.',
		);
	});

	it('leads to the neighbours in the department', () => {
		expect(renderProfile()).toMatch(/href="\/angebote\/turnkloetzchen"[^>]*>Turnklötzchen</u);
		expect(renderProfile({ group: course })).toMatch(
			/href="\/angebote\/e-jugend"[^>]*><span aria-hidden="true">← <\/span>E-Jugend</u,
		);
	});

	it('leaves out the facts when there are none', () => {
		const group = { ...course, maxAge: null, minAge: null, trainingTimes: null };

		expect(renderProfile({ group })).not.toContain('Auf einen Blick');
	});
});
