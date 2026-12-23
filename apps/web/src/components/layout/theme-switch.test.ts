import { chooseTheme } from '@hsv-web/ui/theme';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { renderAstro } from '#/test/render-astro.ts';

import ThemeSwitch from './theme-switch.astro';
import { setUpThemeSwitch } from './theme-switch.ts';

describe('markup', () => {
	it('opens the menu with a named button', async () => {
		const html = await renderAstro(ThemeSwitch, { id: 'theme-bar' });

		expect(html).toMatch(/<button aria-label="Farbschema"[^>]* popovertarget="theme-bar"/u);
		expect(html).toContain('id="theme-bar" popover="auto"');
	});

	it('is a named group of three radio buttons', async () => {
		const html = await renderAstro(ThemeSwitch, { id: 'theme-bar' });

		expect(html).toContain('>Farbschema</legend>');
		expect(html.match(/type="radio"/gu)).toHaveLength(3);

		for (const label of ['Hell', 'Dunkel', 'System']) {
			expect(html).toMatch(new RegExp(`</svg>\\s*${label}\\s*</label>`, 'u'));
		}
	});

	it('is invisible without JavaScript', async () => {
		await expect(renderAstro(ThemeSwitch, { id: 'theme-bar' })).resolves.toContain(
			'<div class="invisible" data-theme-switch',
		);
	});
});

interface FakeOption extends EventTarget {
	checked: boolean;
	dataset: { icon: string; name: string };
	value: string;
}

interface FakeElement {
	setAttribute: (name: string, value: string) => void;
}

/** The few parts of the switch its script touches. */
interface FakeSwitch {
	button: FakeElement;
	getChecked: () => string[];
	icon: FakeElement;
	menu: { hidePopover: () => void };
	/** The option for the dark theme. */
	option: FakeOption;
	removeClass: (name: string) => void;
	root: HTMLElement;
}

function createOption(value: string): FakeOption {
	return Object.assign(new EventTarget(), {
		checked: false,
		dataset: { icon: `icon-${value}`, name: `Farbschema: ${value}` },
		value,
	});
}

function createSwitch(): FakeSwitch {
	const button = { setAttribute: vi.fn<(name: string, value: string) => void>() };
	const icon = { setAttribute: vi.fn<(name: string, value: string) => void>() };
	const menu = { hidePopover: vi.fn<() => void>() };
	const option = createOption('dark');
	const options = [createOption('light'), option, createOption('system')];
	const removeClass = vi.fn<(name: string) => void>();
	const parts: Record<string, unknown> = { '[popover]': menu, button, 'button path': icon };
	const root: HTMLElement = Object.assign(Object.create(null), {
		classList: { remove: removeClass },
		querySelector: (selector: string) => parts[selector],
		querySelectorAll: () => options,
	});

	return {
		button,
		getChecked: () => options.filter(({ checked }) => checked).map(({ value }) => value),
		icon,
		menu,
		option,
		removeClass,
		root,
	};
}

describe(setUpThemeSwitch, () => {
	beforeEach(() => {
		vi.stubGlobal('document', { documentElement: { dataset: {} }, querySelectorAll: () => [] });
		vi.stubGlobal('localStorage', {
			removeItem: vi.fn<(key: string) => void>(),
			setItem: vi.fn<(key: string, value: string) => void>(),
		});
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('shows the current choice and becomes visible', () => {
		chooseTheme('light');
		const { button, getChecked, icon, removeClass, root } = createSwitch();

		setUpThemeSwitch(root);

		expect(getChecked()).toStrictEqual(['light']);
		expect(button.setAttribute).toHaveBeenCalledWith('aria-label', 'Farbschema: light');
		expect(icon.setAttribute).toHaveBeenCalledWith('d', 'icon-light');
		expect(removeClass).toHaveBeenCalledWith('invisible');
	});

	it('shows a choice in every switch of the page', () => {
		const bar = createSwitch();
		const menu = createSwitch();
		setUpThemeSwitch(bar.root);
		setUpThemeSwitch(menu.root);

		bar.option.dispatchEvent(new Event('change'));

		expect(bar.getChecked()).toStrictEqual(['dark']);
		expect(menu.getChecked()).toStrictEqual(['dark']);
	});

	it('closes the menu after a click, but not after the click of an arrow key', () => {
		const { menu, option, root } = createSwitch();
		setUpThemeSwitch(root);

		option.dispatchEvent(new CustomEvent('click', { detail: 0 }));

		expect(menu.hidePopover).not.toHaveBeenCalled();

		option.dispatchEvent(new CustomEvent('click', { detail: 1 }));

		expect(menu.hidePopover).toHaveBeenCalledOnce();
	});

	it.each([
		['Enter', 1],
		[' ', 1],
		['ArrowDown', 0],
	])('after the key "%s" closes the menu %i times', (key, times) => {
		const { menu, option, root } = createSwitch();
		setUpThemeSwitch(root);

		option.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { key }));

		expect(menu.hidePopover).toHaveBeenCalledTimes(times);
	});
});
