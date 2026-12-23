// @vitest-environment jsdom
import { describe, expect, it } from 'vite-plus/test';

import { setUpTrainingPlan } from './training-plan.ts';

/** Tuesday in Neuwied. */
const tuesday = new Date('2027-03-02T12:00:00Z');

function createPlan(): HTMLElement {
	const plan = document.createElement('div');
	plan.innerHTML = `
		<fieldset hidden>
			<button data-department="" data-result="3" aria-pressed="true"></button>
			<button data-department="t" data-result="1" aria-pressed="false"></button>
		</fieldset>
		<output>3</output>
		<section data-weekday="monday">
			<span data-today-badge hidden></span><ul><li data-department="f"></li></ul>
		</section>
		<section data-weekday="tuesday">
			<span data-today-badge hidden></span>
			<ul><li data-department="f"></li><li data-department="t"></li></ul>
		</section>`;

	return plan;
}

function hiddenOf(plan: HTMLElement, selector: string): boolean[] {
	return [...plan.querySelectorAll<HTMLElement>(selector)].map((element) =>
		element.hasAttribute('hidden'),
	);
}

describe('the script of the training plan', () => {
	it('marks today and shows the filter', () => {
		const plan = createPlan();

		setUpTrainingPlan(plan, tuesday);

		expect(plan.querySelector<HTMLElement>('[data-today]')?.dataset.weekday).toBe('tuesday');
		expect(hiddenOf(plan, '[data-today-badge]')).toStrictEqual([true, false]);
		expect(plan.querySelector('fieldset')?.hidden).toBe(false);
	});

	it('shows one department and hides days without it', () => {
		const plan = createPlan();
		setUpTrainingPlan(plan, tuesday);
		const [all, gymnastics] = plan.querySelectorAll('button');

		gymnastics?.click();

		expect(hiddenOf(plan, 'section')).toStrictEqual([true, false]);
		expect(hiddenOf(plan, 'li')).toStrictEqual([true, true, false]);
		expect(plan.querySelector('output')?.textContent).toBe('1');
		expect(gymnastics?.getAttribute('aria-pressed')).toBe('true');

		all?.click();

		expect(hiddenOf(plan, 'section')).toStrictEqual([false, false]);
		expect(hiddenOf(plan, 'li')).toStrictEqual([false, false, false]);
	});
});
