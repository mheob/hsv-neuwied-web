// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { setUpFeeCalculator, setUpFeeToggle } from './fee-calculator.ts';

const yearlyPrices = {
	activeAdult: 108,
	activeYouth: 120,
	familyActive: 102,
	familyChild: 0,
	familyPassive: 42,
	passive: 54,
};

function group(name: string, value: string): string {
	return `<div><button data-step="-1"></button><input name="${name}" value="${value}"><button data-step="1"></button></div>`;
}

function getElement(selector: string): HTMLElement {
	const element = document.querySelector<HTMLElement>(selector);

	if (element === null) {
		throw new Error(`Missing ${selector}`);
	}
	return element;
}

function getField(name: string): HTMLInputElement {
	const field = document.querySelector<HTMLInputElement>(`input[name="${name}"]`);

	if (field === null) {
		throw new Error(`Missing ${name}`);
	}
	return field;
}

function getStep(name: string, step: number): HTMLElement {
	return getElement(`div:has(> input[name="${name}"]) > button[data-step="${step}"]`);
}

function type(name: string, value: string): void {
	const field = getField(name);
	field.value = value;
	field.dispatchEvent(new Event('input'));
	field.dispatchEvent(new Event('change'));
}

describe('fee calculator', () => {
	beforeEach(() => {
		document.body.innerHTML = `
			<section data-free="frei" data-locale="de">
				${group('activeAdults', '1')}${group('passiveAdults', '0')}${group('activeYouths', '0')}
				${group('passiveYouths', '0')}${group('passiveChildren', '0')}${group('newFootballers', '0')}
				<span data-yearly data-text="{price} im Jahr"></span>
				<span data-admission data-price="20" data-text="einmalig {price}"></span>
				<p data-half-year data-text="{price} je Halbjahr"></p>
				<ul>${Object.entries(yearlyPrices)
					.map(
						([kind, price]) =>
							`<li data-kind="${kind}" data-price="${price}"><b data-count></b><i data-sum></i></li>`,
					)
					.join('')}<li data-reduction data-price="408"><i data-sum></i></li></ul>
				<p data-rule data-family="spart {price}" data-single="einzeln"></p>
			</section>`;
		setUpFeeCalculator(getElement('section'));
	});

	it('adds a child and applies the family fee', () => {
		getStep('activeYouths', 1).click();

		expect(getElement('[data-yearly]').textContent).toBe('204,00\u00A0€ im Jahr');
		expect(getElement('[data-half-year]').textContent).toBe('102,00\u00A0€ je Halbjahr');
		expect(getElement('[data-rule]').textContent).toBe('spart 24,00\u00A0€');
		expect(getElement('[data-kind="familyActive"] [data-count]').textContent).toBe('2');
		expect(getElement('[data-kind="activeAdult"]').hidden).toBe(true);
	});

	it('says that a passive child is free in a family', () => {
		getStep('passiveChildren', 1).click();

		expect(getElement('[data-kind="familyChild"] [data-sum]').textContent).toBe('frei');
	});

	it('shows what the maximum takes off', () => {
		for (let children = 0; children < 3; children += 1) {
			getStep('activeYouths', 1).click();
		}

		expect(getElement('[data-reduction]').hidden).toBe(true);

		getStep('activeYouths', 1).click();

		expect(getElement('[data-reduction]').hidden).toBe(false);
		expect(getElement('[data-reduction] [data-sum]').textContent).toBe('-102,00\u00A0€');
		expect(getElement('[data-yearly]').textContent).toBe('408,00\u00A0€ im Jahr');
	});

	it('shows the admission fee only for new footballers', () => {
		expect(getElement('[data-admission]').hidden).toBe(true);

		getStep('newFootballers', 1).click();

		expect(getElement('[data-admission]').hidden).toBe(false);
		expect(getElement('[data-admission]').textContent).toBe('einmalig 20,00\u00A0€');
	});

	it('has never more new footballers than active members', () => {
		getStep('newFootballers', 1).click();
		getStep('newFootballers', 1).click();

		expect(getField('newFootballers').value).toBe('1');

		getStep('activeAdults', -1).click();

		expect(getField('newFootballers').value).toBe('0');
		expect(getStep('newFootballers', 1).getAttribute('aria-disabled')).toBe('true');
	});

	it('does not go below zero and turns other characters into zero', () => {
		getStep('passiveAdults', -1).click();
		type('activeAdults', 'x');

		expect(getField('passiveAdults').value).toBe('0');
		expect(getField('activeAdults').value).toBe('0');
		expect(getElement('[data-yearly]').textContent).toBe('0,00\u00A0€ im Jahr');
		expect(getElement('[data-rule]').hidden).toBe(true);
	});
});

describe('fee toggle', () => {
	beforeEach(() => {
		location.hash = '';
		Element.prototype.scrollIntoView = vi.fn<() => void>();
		vi.stubGlobal('matchMedia', () => ({ matches: false }));
		document.body.innerHTML =
			'<button data-fee-toggle aria-expanded="false"></button><div hidden><section id="beitragsrechner"></section></div>';
	});

	it('shows the calculator, moves the focus there and hides it again', () => {
		setUpFeeToggle(getElement('div'));
		const button = getElement('button');

		button.click();

		expect(getElement('div').hidden).toBe(false);
		expect(button.getAttribute('aria-expanded')).toBe('true');
		expect(document.activeElement).toBe(getElement('section'));

		button.click();

		expect(getElement('div').hidden).toBe(true);
		expect(button.getAttribute('aria-expanded')).toBe('false');
	});

	it('opens for a link to the calculator', () => {
		location.hash = '#beitragsrechner';
		setUpFeeToggle(getElement('div'));

		expect(getElement('div').hidden).toBe(false);
	});
});
