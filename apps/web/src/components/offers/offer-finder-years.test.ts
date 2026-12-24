// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { setUpOfferFinder } from './offer-finder.ts';

interface Finder {
	enter: (value: string, event?: 'change' | 'input') => void;
	error: () => string | null;
	field: HTMLInputElement;
	pressed: () => (string | undefined)[];
	root: HTMLElement;
	text: () => string | null;
	titles: () => (string | undefined)[];
}

function get(root: Element, selector: string): HTMLElement {
	const element = root.querySelector<HTMLElement>(selector);
	if (element === null) {
		throw new Error(`Missing: ${selector}`);
	}

	return element;
}

function createFinder(noMatch = 'data-no-match="Schreib uns."'): Finder {
	const root = document.createElement('div');
	root.innerHTML = `
		<button data-age="a" data-result="Alter a" aria-pressed="true"></button>
		<button data-age="b" data-result="Alter b" aria-pressed="false"></button>
		<input maxlength="4" data-min="1926" data-max="2026" data-error="Fehler" ${noMatch}
			data-result="{year}: {count}" data-teams="{year} spielt hier: {teams}." />
		<p data-year-error></p>
		<output class="sr-only">Alter a</output>
		<ul>
			<li data-ages="a" data-title="G" data-oldest="2020" data-team-youngest="2021"></li>
			<li data-ages="a" data-title="Kurs" data-oldest="2019" data-youngest="2022"></li>
			<li data-ages="b" data-title="E" data-oldest="2016" data-youngest="2017" data-team-youngest="2017" hidden></li>
			<li data-ages="b" data-title="Senioren" data-youngest="2008" hidden></li>
		</ul>`;
	setUpOfferFinder(root, 0);
	const field = root.querySelector('input') ?? document.createElement('input');

	return {
		enter: (value, event = 'input') => {
			field.value = value;
			field.dispatchEvent(new Event(event));
		},
		error: () => get(root, '[data-year-error]').textContent,
		field,
		pressed: () =>
			[...root.querySelectorAll<HTMLElement>('[aria-pressed="true"]')].map(
				({ dataset }) => dataset.age,
			),
		root,
		text: () => get(root, 'output').textContent,
		titles: () =>
			[...root.querySelectorAll<HTMLElement>('li:not([hidden])')].map(
				({ dataset }) => dataset.title,
			),
	};
}

describe('the birth year in the offer finder', () => {
	beforeEach(() => {
		vi.stubGlobal('matchMedia', () => ({ matches: true }));
	});

	it('names the youth team and shows it first', () => {
		const { enter, pressed, root, text, titles } = createFinder();

		enter('2020');

		expect(titles()).toStrictEqual(['G', 'Kurs']);
		expect(text()).toBe('2020 spielt hier: G.');
		expect(get(root, 'output').classList.contains('sr-only')).toBe(false);
		expect(pressed()).toStrictEqual([]);
	});

	it('puts an open team last for children below its class', () => {
		const { enter, text, titles } = createFinder();

		enter('2022');

		expect(titles()).toStrictEqual(['Kurs', 'G']);
		expect(text()).toBe('2022: 2');
	});

	it('answers adults and years without an offer', () => {
		const { enter, text, titles } = createFinder();

		enter('1980');

		expect(titles()).toStrictEqual(['Senioren']);
		expect(text()).toBe('1980: 1');

		enter('2012');

		expect(titles()).toStrictEqual([]);
		expect(text()).toBe('Schreib uns.');
	});

	it('tells the number when the editors wrote no hint', () => {
		const { enter, text } = createFinder('');

		enter('2012');

		expect(text()).toBe('2012: 0');
	});

	it('complains about a wrong year, but not while somebody types', () => {
		const { enter, error, field, titles } = createFinder();

		enter('20');

		expect(error()).toBe('');

		enter('20', 'change');

		expect(error()).toBe('Fehler');
		expect(field.getAttribute('aria-invalid')).toBe('true');

		enter('2031');

		expect(error()).toBe('Fehler');
		expect(titles()).toStrictEqual(['G', 'Kurs']);

		enter('2017');

		expect(error()).toBe('');
		expect(field.getAttribute('aria-invalid')).toBe('false');
	});

	it('returns to the last age and its order when the field is emptied', () => {
		const { enter, pressed, text, titles } = createFinder();

		enter('2022');
		enter('');

		expect(titles()).toStrictEqual(['G', 'Kurs']);
		expect(pressed()).toStrictEqual(['a']);
		expect(text()).toBe('Alter a');
	});

	it('empties the field when an age is chosen', () => {
		const { enter, field, root, titles } = createFinder();

		enter('2020');
		get(root, '[data-age="b"]').click();

		expect(field.value).toBe('');
		expect(titles()).toStrictEqual(['E', 'Senioren']);
	});
});
