import {
	chooseTheme,
	getThemePreference,
	subscribeToTheme,
	themePreferences,
} from '@hsv-web/ui/theme';

function showCurrentTheme(root: HTMLElement): void {
	const current = getThemePreference();

	for (const option of root.querySelectorAll('input')) {
		option.checked = option.value === current;

		if (option.checked) {
			const { icon = '', name = '' } = option.dataset;
			const button = root.querySelector('button');
			button?.setAttribute('aria-label', name);
			button?.setAttribute('title', name);
			root.querySelector('button path')?.setAttribute('d', icon);
		}
	}
}

function connectOption(option: HTMLInputElement, menu: HTMLElement | null): void {
	option.addEventListener('change', () => {
		const preference = themePreferences.find((value) => value === option.value);

		if (preference) {
			chooseTheme(preference);
		}
	});

	// The arrow keys also fire a click, but without a count: the menu stays open then.
	option.addEventListener('click', ({ detail }) => {
		if (detail > 0) {
			menu?.hidePopover();
		}
	});

	option.addEventListener('keydown', (event) => {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault();
			menu?.hidePopover();
		}
	});
}

/**
 * Brings a theme switch to life: it shows the current choice, passes on a new one, closes its menu
 * and becomes visible.
 *
 * @param root - The outer element of `theme-switch.astro`.
 */
export function setUpThemeSwitch(root: HTMLElement): void {
	const menu = root.querySelector<HTMLElement>('[popover]');

	for (const option of root.querySelectorAll('input')) {
		connectOption(option, menu);
	}

	subscribeToTheme(() => {
		showCurrentTheme(root);
	});
	showCurrentTheme(root);
	root.classList.remove('invisible');
}
