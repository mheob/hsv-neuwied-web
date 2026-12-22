import { useId, useSyncExternalStore } from 'react';

import { joinClassNames } from '../lib/class-names.ts';
import {
	chooseTheme,
	getThemePreference,
	subscribeToTheme,
	themePreferences,
	type ThemePreference,
} from '../theme/theme.ts';

export interface ThemeSwitchProps {
	/** The visible and spoken texts: the name of the group and of each option. */
	labels: Record<ThemePreference | 'legend', string>;
}

const ICONS: Record<ThemePreference, string> = {
	dark: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
	light:
		'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
	system: 'M3 4h18v12H3zm5 17h8m-4-5v5',
};

function Icon({ className = 'size-5', path }: Readonly<{ className?: string; path: string }>) {
	return (
		<svg
			aria-hidden="true"
			className={joinClassNames('shrink-0', className)}
			fill="none"
			stroke="currentColor"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth="2"
			viewBox="0 0 24 24"
		>
			<path d={path} />
		</svg>
	);
}

/** An option of the menu, as far as closing the menu needs it. */
interface MenuOption {
	closest: (selector: string) => (Element & { hidePopover: () => void }) | null;
}

function closeMenu(option: MenuOption): void {
	option.closest('[popover]')?.hidePopover();
}

/**
 * Closes the menu after a click on an option. The arrow keys also fire a click, but without a count:
 * the menu stays open then.
 *
 * @param event - The click on an option.
 */
export function closeAfterClick(
	event: Readonly<{ currentTarget: MenuOption; detail: number }>,
): void {
	if (event.detail > 0) {
		closeMenu(event.currentTarget);
	}
}

/**
 * Closes the menu when Enter or the space bar confirms the choice.
 *
 * @param event - The key press on an option.
 */
export function closeAfterKey(
	event: Readonly<{ currentTarget: MenuOption; key: string; preventDefault: () => void }>,
): void {
	if (event.key === 'Enter' || event.key === ' ') {
		event.preventDefault();
		closeMenu(event.currentTarget);
	}
}

function getServerPreference(): null {
	return null;
}

/**
 * The choice between light, dark and system, made for the dark blue areas such as the header. A
 * button with the icon of the current choice opens a small menu, a native popover: Escape and a click
 * outside close it. Inside is a group of native radio buttons, so the arrow keys work as usual. The
 * server does not know the choice, so the control is invisible until it runs in the browser; without
 * JavaScript it stays that way and the system setting decides.
 *
 * @param props - The component props.
 * @param props.labels - The texts of the group and its options.
 * @returns The rendered control.
 */
export function ThemeSwitch({ labels }: ThemeSwitchProps) {
	const id = useId();
	// `useId` contains characters that a CSS identifier must not have.
	const anchor = `--theme-${id.replaceAll(/[^\w-]/gu, '')}`;
	const current = useSyncExternalStore(subscribeToTheme, getThemePreference, getServerPreference);
	const name = current ? `${labels.legend}: ${labels[current]}` : labels.legend;

	return (
		<div className={current ? undefined : 'invisible'}>
			<button
				aria-label={name}
				className="hover:bg-night-raised flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1 px-2"
				popoverTarget={id}
				style={{ anchorName: anchor }}
				title={name}
				type="button"
			>
				<Icon path={ICONS[current ?? 'system']} />
				<Icon className="size-4" path="m6 9 6 6 6-6" />
			</button>
			<div
				className="night-area border-night-raised inset-auto m-0 border-2 p-1 [position-area:block-end_span-inline-start] [position-try-fallbacks:flip-block,flip-inline,flip-block_flip-inline]"
				id={id}
				popover="auto"
				style={{ positionAnchor: anchor }}
			>
				<fieldset className="m-0 grid border-0 p-0">
					<legend className="sr-only">{labels.legend}</legend>
					{themePreferences.map((preference) => (
						<label
							key={preference}
							className="hover:bg-night-raised has-checked:bg-night-foreground has-checked:text-night has-focus-visible:outline-night-focus flex min-h-11 cursor-pointer items-center gap-3 pr-5 pl-3 font-medium has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 forced-colors:has-checked:bg-[Highlight] forced-colors:has-checked:text-[HighlightText] forced-colors:has-checked:forced-color-adjust-none"
						>
							<input
								checked={current === preference}
								className="sr-only"
								name={id}
								onClick={closeAfterClick}
								onChange={() => {
									chooseTheme(preference);
								}}
								onKeyDown={closeAfterKey}
								type="radio"
								value={preference}
							/>
							<Icon path={ICONS[preference]} />
							{labels[preference]}
						</label>
					))}
				</fieldset>
			</div>
		</div>
	);
}
