import { describe, expect, it } from 'vite-plus/test';

import { course, department, youthTeam } from '#/offers.samples.ts';

import { getPageDescription, getPageTitle, getProfileName, getYouthDescription } from './meta.ts';

const date = new Date('2027-01-01T12:00:00+01:00');

describe(getPageTitle, () => {
	it('adds the short name of the club to the name of a page', () => {
		expect(getPageTitle('Verein', null, 'de')).toBe('Verein · HSV Neuwied');
	});

	it('takes the title from the Studio instead of the name', () => {
		expect(getPageTitle('Angebote', { title: { de: 'Sport für alle' } }, 'de')).toBe(
			'Sport für alle · HSV Neuwied',
		);
	});

	it('names club, sports and town on the home page', () => {
		expect(getPageTitle(undefined, { title: { de: '  ' } }, 'de')).toBe(
			'HSV Neuwied: Fußball, Kinderturnen, Danceaerobic in Neuwied',
		);
	});

	it('uses a title from the Studio as the whole title of the home page', () => {
		expect(getPageTitle(undefined, { title: { de: 'Eigener Titel' } }, 'de')).toBe('Eigener Titel');
	});
});

describe(getPageDescription, () => {
	it('prefers the description for search engines', () => {
		expect(getPageDescription('Kurztext', { description: { de: 'Eigene' } }, 'de')).toBe('Eigene');
		expect(getPageDescription('Kurztext', { description: null }, 'de')).toBe('Kurztext');
	});
});

describe(getProfileName, () => {
	it('adds the sport to a team, not to a course', () => {
		expect(getProfileName(youthTeam, department, 'de')).toBe('E-Jugend Jugend');
		expect(getProfileName(course, department, 'de')).toBe('Turnklötzchen');
	});
});

describe(getYouthDescription, () => {
	it('tells birth years, training days and place', () => {
		expect(getYouthDescription(youthTeam, department, date, 'de')).toBe(
			'E-Jugend Jugend beim HSV Neuwied, Jahrgänge 2016 und 2017. Training Dienstag: Sportplatz in Neuwied.',
		);
	});

	it('leaves the training out when there is none', () => {
		expect(getYouthDescription({ ...youthTeam, trainingTimes: null }, department, date, 'de')).toBe(
			'E-Jugend Jugend beim HSV Neuwied, Jahrgänge 2016 und 2017.',
		);
	});

	it('is only made for youth teams', () => {
		expect(getYouthDescription(course, department, date, 'de')).toBeUndefined();
	});
});
