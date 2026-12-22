import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { closeAfterClick, closeAfterKey, ThemeSwitch } from '../components/theme-switch.tsx';
import {
	applyTheme,
	chooseTheme,
	getThemePreference,
	initTheme,
	subscribeToTheme,
	themeColors,
	themeInitScript,
	themeStorageKey,
} from './theme.ts';

interface FakePage {
	document: {
		documentElement: { dataset: { theme?: string } };
		querySelectorAll: () => FakeMeta[];
	};
	entries: Map<string, string>;
	localStorage: {
		getItem: (key: string) => string | null;
		removeItem: (key: string) => void;
		setItem: (key: string, value: string) => void;
	};
	metas: FakeMeta[];
}

interface FakeMeta {
	content: string;
	media: string;
}

/**
 * Builds the few parts of a page the theme code touches.
 *
 * @param stored - The value already in storage.
 * @returns The fake page.
 */
function createPage(stored?: string): FakePage {
	const entries = new Map(stored === undefined ? [] : [[themeStorageKey, stored]]);
	const metas: FakeMeta[] = [
		{ content: themeColors.light, media: '(prefers-color-scheme: light)' },
		{ content: themeColors.dark, media: '(prefers-color-scheme: dark)' },
	];
	const dataset: { theme?: string } = {};

	return {
		document: { documentElement: { dataset }, querySelectorAll: () => metas },
		entries,
		localStorage: {
			getItem: (key: string) => entries.get(key) ?? null,
			removeItem: (key: string) => {
				entries.delete(key);
			},
			setItem: (key: string, value: string) => {
				entries.set(key, value);
			},
		},
		metas,
	};
}

function blockStorage(): never {
	throw new Error('SecurityError');
}

const blocked = { getItem: blockStorage, removeItem: blockStorage, setItem: blockStorage };

let page: FakePage;

function stubPage(): void {
	page = createPage();
	vi.stubGlobal('document', page.document);
	vi.stubGlobal('localStorage', page.localStorage);
}

function unstubPage(): void {
	vi.unstubAllGlobals();
}

describe(initTheme, () => {
	beforeEach(stubPage);

	afterEach(unstubPage);

	it.each(['light', 'dark'] as const)('applies a stored %s theme', (theme) => {
		page.entries.set(themeStorageKey, theme);

		initTheme(themeStorageKey, themeColors, applyTheme);

		expect(page.document.documentElement.dataset.theme).toBe(theme);
		expect(page.metas.map((meta) => meta.content)).toStrictEqual([
			themeColors[theme],
			themeColors[theme],
		]);
	});

	it('leaves the system in charge without a stored value', () => {
		initTheme(themeStorageKey, themeColors, applyTheme);

		expect(getThemePreference()).toBe('system');
	});

	it.each(['purple', ''])('leaves the system in charge for %j', (stored) => {
		page.entries.set(themeStorageKey, stored);

		initTheme(themeStorageKey, themeColors, applyTheme);

		expect(getThemePreference()).toBe('system');
		expect(page.metas.map((meta) => meta.content)).toStrictEqual([
			themeColors.light,
			themeColors.dark,
		]);
	});

	it('leaves the system in charge when storage is blocked', () => {
		vi.stubGlobal('localStorage', blocked);

		initTheme(themeStorageKey, themeColors, applyTheme);

		expect(getThemePreference()).toBe('system');
	});
});

describe('themeInitScript', () => {
	it('runs on its own, without anything from the module', () => {
		const inline = createPage('dark');

		runInNewContext(themeInitScript, {
			document: inline.document,
			localStorage: inline.localStorage,
		});

		expect(inline.document.documentElement.dataset.theme).toBe('dark');
	});
});

describe(chooseTheme, () => {
	beforeEach(stubPage);

	afterEach(unstubPage);

	it('applies, stores and announces the picked theme', () => {
		const listener = vi.fn<() => void>();
		const unsubscribe = subscribeToTheme(listener);

		chooseTheme('dark');
		unsubscribe();
		chooseTheme('light');

		expect(listener).toHaveBeenCalledOnce();
		expect(getThemePreference()).toBe('light');
		expect(page.entries.get(themeStorageKey)).toBe('light');
	});

	it('removes the stored value for the system setting', () => {
		chooseTheme('dark');
		chooseTheme('system');

		expect(page.entries.has(themeStorageKey)).toBe(false);
		expect(getThemePreference()).toBe('system');
		expect(page.metas.map((meta) => meta.content)).toStrictEqual([
			themeColors.light,
			themeColors.dark,
		]);
	});

	it('still applies the theme when storage is blocked', () => {
		vi.stubGlobal('localStorage', blocked);

		chooseTheme('dark');

		expect(getThemePreference()).toBe('dark');
	});
});

describe('theme colors', () => {
	it('matches the background token of each theme', async () => {
		const css = await readFile(new URL('../styles/tokens.css', import.meta.url), 'utf8');

		expect(css).toContain(
			`--color-background: light-dark(${themeColors.light}, ${themeColors.dark});`,
		);
	});
});

describe(ThemeSwitch, () => {
	const markup = renderToStaticMarkup(
		createElement(ThemeSwitch, {
			labels: { dark: 'Dunkel', legend: 'Farbschema', light: 'Hell', system: 'System' },
		}),
	);

	it('opens the menu with a named button', () => {
		const target = /popoverTarget="(?<target>[^"]+)"/u.exec(markup)?.groups?.target;

		expect(markup).toContain('aria-label="Farbschema"');
		expect(markup).toContain(`id="${target}" popover="auto"`);
	});

	it('is a named group of three radio buttons', () => {
		expect(markup).toContain('>Farbschema</legend>');
		expect(markup.match(/type="radio"/gu)).toHaveLength(3);

		for (const label of ['Hell', 'Dunkel', 'System']) {
			expect(markup).toContain(`</svg>${label}</label>`);
		}
	});

	it('is invisible without JavaScript', () => {
		expect(markup).toContain('invisible');
	});
});

/** An option of the theme menu, as far as closing the menu needs it. */
function createOption(): {
	currentTarget: Parameters<typeof closeAfterClick>[0]['currentTarget'];
	hidePopover: () => void;
} {
	const hidePopover = vi.fn<() => void>();
	const menu = Object.assign(Object.create(null), { hidePopover });

	return { currentTarget: { closest: () => menu }, hidePopover };
}

describe(closeAfterClick, () => {
	it('closes the menu after a click', () => {
		const { currentTarget, hidePopover } = createOption();

		closeAfterClick({ currentTarget, detail: 1 });

		expect(hidePopover).toHaveBeenCalledOnce();
	});

	it('leaves the menu open for the click of an arrow key', () => {
		const { currentTarget, hidePopover } = createOption();

		closeAfterClick({ currentTarget, detail: 0 });

		expect(hidePopover).not.toHaveBeenCalled();
	});
});

describe(closeAfterKey, () => {
	it.each(['Enter', ' '])('closes the menu with the key "%s"', (key) => {
		const { currentTarget, hidePopover } = createOption();

		closeAfterKey({ currentTarget, key, preventDefault: vi.fn<() => void>() });

		expect(hidePopover).toHaveBeenCalledOnce();
	});

	it('leaves the menu open for other keys', () => {
		const { currentTarget, hidePopover } = createOption();

		closeAfterKey({ currentTarget, key: 'ArrowDown', preventDefault: vi.fn<() => void>() });

		expect(hidePopover).not.toHaveBeenCalled();
	});
});
