/** The choice of the visitor. `system` follows the setting of the device and is the default. */
export const themePreferences = ['light', 'dark', 'system'] as const;

export type ThemePreference = (typeof themePreferences)[number];

/** The `localStorage` key of a chosen theme. Nothing is stored while the system decides. */
export const themeStorageKey = 'hsv-theme';

/** The browser bar color per theme: the value of `--color-background` in `tokens.css`. */
export const themeColors = { dark: '#02162f', light: '#ffffff' } as const;

/**
 * Applies a theme to the page: `data-theme` on the root element and the `theme-color` metas. Any
 * value other than `light` or `dark` hands the choice back to the system.
 *
 * The function runs inline before the first paint (see {@link themeInitScript}), so it must not
 * use anything from outside its own body.
 *
 * @param theme - The chosen or stored value.
 * @param colors - The browser bar color per theme.
 */
export function applyTheme(theme: string | null, colors: { dark: string; light: string }): void {
	const forced = theme === 'light' || theme === 'dark' ? theme : undefined;

	if (forced) {
		document.documentElement.dataset.theme = forced;
	} else {
		delete document.documentElement.dataset.theme;
	}

	for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
		meta.content = colors[forced ?? (meta.media.includes('dark') ? 'dark' : 'light')];
	}
}

/**
 * Applies the stored theme. A blocked `localStorage` leaves the choice to the system. Runs inline
 * like {@link applyTheme}, which is why that function is passed in.
 *
 * @param key - The `localStorage` key.
 * @param colors - The browser bar color per theme.
 * @param apply - {@link applyTheme}.
 */
export function initTheme(
	key: string,
	colors: { dark: string; light: string },
	apply: typeof applyTheme,
): void {
	try {
		apply(localStorage.getItem(key), colors);
	} catch {
		// Storage is blocked: the system setting stays in charge.
	}
}

/** The script for the document head, so the page never flashes in the wrong theme. */
export const themeInitScript = `(${initTheme.toString()})(${JSON.stringify(themeStorageKey)}, ${JSON.stringify(themeColors)}, ${applyTheme.toString()});`;

/**
 * Stores the choice of the visitor; `system` removes it. A blocked `localStorage` is ignored, the
 * choice then lasts for the current page only.
 *
 * @param preference - The picked option.
 */
function storeTheme(preference: ThemePreference): void {
	try {
		if (preference === 'system') {
			localStorage.removeItem(themeStorageKey);
		} else {
			localStorage.setItem(themeStorageKey, preference);
		}
	} catch {
		// Storage is blocked: nothing to keep.
	}
}

const listeners = new Set<() => void>();

function announceTheme(): void {
	for (const listener of listeners) {
		listener();
	}
}

/**
 * Registers a listener for picked themes, so several controls on a page stay in step.
 *
 * @param listener - Called after every pick, also one in another tab.
 * @returns A function that removes the listener.
 */
export function subscribeToTheme(listener: () => void): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

/**
 * Reads the theme of the page, which is the truth even when nothing could be stored.
 *
 * @returns The forced theme of the root element, or `system`.
 */
export function getThemePreference(): ThemePreference {
	const { theme } = document.documentElement.dataset;
	return theme === 'light' || theme === 'dark' ? theme : 'system';
}

/**
 * Applies and stores the theme the visitor picked.
 *
 * @param preference - The picked option.
 */
export function chooseTheme(preference: ThemePreference): void {
	applyTheme(preference, themeColors);
	storeTheme(preference);
	announceTheme();
}

/**
 * Applies a choice made in another tab. A cleared storage has no key and hands the choice back to the
 * system.
 *
 * @param event - The `storage` event of the window.
 */
export function followStoredTheme(event: Pick<StorageEvent, 'key' | 'newValue'>): void {
	if (event.key === themeStorageKey || event.key === null) {
		applyTheme(event.newValue, themeColors);
		announceTheme();
	}
}
