/* The behaviour of `fee-calculator.astro`: every change of a number shows the new result. */
import { calculateFees, type FeePrices, formatPrice, type Household, yearlyKinds } from '#/fees.ts';

/** One digit is enough for a family and keeps the field small. */
const maxMembers = 9;

function setText(element: Element | null, text: string): void {
	// The same text again would be read aloud again.
	if (element !== null && element.textContent !== text) {
		element.textContent = text;
	}
}

/**
 * Brings a fee calculator to life.
 *
 * @param calculator - The outer element of `fee-calculator.astro`.
 */
export function setUpFeeCalculator(calculator: HTMLElement): void {
	const { free = '', locale = 'de' } = calculator.dataset;
	const find = (selector: string): HTMLElement | null => calculator.querySelector(selector);
	const readPrice = (selector: string): number => Number(find(selector)?.dataset.price);
	const prices: FeePrices = {
		activeAdult: readPrice('[data-kind="activeAdult"]'),
		activeYouth: readPrice('[data-kind="activeYouth"]'),
		familyActive: readPrice('[data-kind="familyActive"]'),
		familyChild: readPrice('[data-kind="familyChild"]'),
		familyMaximum: readPrice('[data-reduction]'),
		familyPassive: readPrice('[data-kind="familyPassive"]'),
		footballAdmission: readPrice('[data-admission]'),
		passive: readPrice('[data-kind="passive"]'),
	};
	const getField = (name: keyof Household): HTMLInputElement | null =>
		calculator.querySelector(`input[name="${name}"]`);

	const read = (name: keyof Household): number => {
		const value = Number.parseInt(getField(name)?.value ?? '', 10);

		return Number.isNaN(value) ? 0 : Math.min(Math.max(value, 0), maxMembers);
	};

	const getLimit = (field: HTMLInputElement): number =>
		field.name === 'newFootballers' ? read('activeAdults') + read('activeYouths') : maxMembers;

	const showPrice = (selector: string, price: number): void => {
		const element = find(selector);
		setText(element, (element?.dataset.text ?? '').replace('{price}', formatPrice(price, locale)));
	};

	const updateSteps = (): void => {
		for (const button of calculator.querySelectorAll<HTMLButtonElement>('button[data-step]')) {
			const field = button.parentElement?.querySelector('input');

			if (field) {
				const value = Number(field.value);
				const isEnd = button.dataset.step === '1' ? value >= getLimit(field) : value <= 0;
				// Not `disabled`: the button would lose the focus while somebody uses it.
				button.setAttribute('aria-disabled', String(isEnd));
			}
		}
	};

	const update = (): void => {
		const footballers = getField('newFootballers');

		// Fewer active members can leave more new footballers than there are.
		if (footballers !== null && Number(footballers.value) > getLimit(footballers)) {
			footballers.value = String(getLimit(footballers));
		}

		const household: Household = {
			activeAdults: read('activeAdults'),
			activeYouths: read('activeYouths'),
			newFootballers: read('newFootballers'),
			passiveAdults: read('passiveAdults'),
			passiveChildren: read('passiveChildren'),
			passiveYouths: read('passiveYouths'),
		};
		const { admission, counts, reduction, saving, yearly } = calculateFees(household, prices);
		const admissionLine = find('[data-admission]');
		const reductionLine = find('[data-reduction]');
		const rule = find('[data-rule]');

		showPrice('[data-yearly]', yearly);
		showPrice('[data-half-year]', yearly / 2);
		showPrice('[data-admission]', admission);
		if (admissionLine !== null) {
			admissionLine.hidden = admission === 0;
		}

		if (reductionLine !== null) {
			reductionLine.hidden = reduction === 0;
			setText(reductionLine.querySelector('[data-sum]'), formatPrice(-reduction, locale));
		}

		let members = 0;
		for (const kind of yearlyKinds) {
			const line = find(`[data-kind="${kind}"]`);
			const count = counts[kind];
			members += count;

			if (line !== null) {
				line.hidden = count === 0;
				setText(line.querySelector('[data-count]'), String(count));
				setText(
					line.querySelector('[data-sum]'),
					prices[kind] === 0 ? free : formatPrice(count * prices[kind], locale),
				);
			}
		}
		if (rule !== null) {
			const { family = '', single = '' } = rule.dataset;
			rule.hidden = members === 0;
			setText(rule, saving > 0 ? family.replace('{price}', formatPrice(saving, locale)) : single);
		}
		updateSteps();
	};

	for (const field of calculator.querySelectorAll('input')) {
		field.addEventListener('focus', () => {
			field.select();
		});
		field.addEventListener('input', update);
		// Fires when the field is left: an empty field or a letter becomes a number.
		field.addEventListener('change', () => {
			const value = Number.parseInt(field.value, 10);
			field.value = String(Number.isNaN(value) ? 0 : Math.min(Math.max(value, 0), getLimit(field)));
			update();
		});
	}
	for (const button of calculator.querySelectorAll<HTMLButtonElement>('button[data-step]')) {
		button.addEventListener('click', () => {
			const field = button.parentElement?.querySelector('input');

			if (field && button.getAttribute('aria-disabled') !== 'true') {
				field.value = String((Number.parseInt(field.value, 10) || 0) + Number(button.dataset.step));
				update();
			}
		});
	}
	// Browsers keep what was typed when a page is reloaded.
	update();
}

/**
 * Lets a button show and hide the calculator. It is far away from the button on a phone, so the page
 * scrolls there and the focus follows. A link to the calculator opens it as well.
 *
 * @param calculator - The outer element of `fee-calculator.astro`.
 */
export function setUpFeeToggle(calculator: HTMLElement): void {
	const section = calculator.querySelector<HTMLElement>('section[id]');
	const button = document.querySelector<HTMLButtonElement>('button[data-fee-toggle]');

	if (section === null) {
		return;
	}

	const show = (isShown: boolean): void => {
		calculator.hidden = !isShown;
		button?.setAttribute('aria-expanded', String(isShown));

		if (isShown) {
			const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
			section.tabIndex = -1;
			section.focus({ preventScroll: true });
			calculator.scrollIntoView({ behavior: isCalm ? 'auto' : 'smooth', block: 'start' });
		}
	};
	const followLink = (): void => {
		if (location.hash === `#${section.id}`) {
			show(true);
		}
	};

	button?.addEventListener('click', () => {
		show(calculator.hidden !== false);
	});
	globalThis.addEventListener('hashchange', followLink);
	followLink();
}
