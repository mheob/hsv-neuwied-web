/* The behaviour of `training-plan.astro`: marks today and filters by department. */
import { getWeekday } from '#/training-plan.ts';

function markToday(plan: HTMLElement, date: Date): void {
	const day = plan.querySelector<HTMLElement>(`section[data-weekday="${getWeekday(date)}"]`);
	const badge = day?.querySelector<HTMLElement>('[data-today-badge]');

	if (day && badge) {
		day.dataset.today = '';
		badge.hidden = false;
	}
}

function showDepartment(days: NodeListOf<HTMLElement>, department: string): void {
	for (const day of days) {
		let isEmpty = true;
		for (const entry of day.querySelectorAll<HTMLElement>('li[data-department]')) {
			const isOther = department !== '' && entry.dataset.department !== department;
			entry.hidden = isOther;
			isEmpty &&= isOther;
		}
		day.hidden = isEmpty;
	}
}

/**
 * Brings a training plan to life. A day without an entry of the chosen department is hidden.
 *
 * @param plan - The outer element of `training-plan.astro`.
 * @param date - Now, to mark today.
 */
export function setUpTrainingPlan(plan: HTMLElement, date: Date): void {
	const chips = plan.querySelectorAll<HTMLButtonElement>('button[data-department]');
	const days = plan.querySelectorAll<HTMLElement>('section[data-weekday]');
	const filter = plan.querySelector('fieldset');
	const output = plan.querySelector('output');

	markToday(plan, date);
	if (filter !== null) {
		filter.hidden = false;
	}

	for (const chip of chips) {
		chip.addEventListener('click', () => {
			const { department = '', result = '' } = chip.dataset;

			for (const other of chips) {
				other.setAttribute('aria-pressed', String(other === chip));
			}
			// The same text again would be read aloud again.
			if (output !== null && output.textContent !== result) {
				output.textContent = result;
			}
			showDepartment(days, department);
		});
	}
}
