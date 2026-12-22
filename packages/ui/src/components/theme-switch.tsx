import { useId, useSyncExternalStore } from 'react';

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

function getServerPreference(): null {
	return null;
}

/**
 * The choice between light, dark and system, made for the dark blue areas such as the header.
 * It is a group of native radio buttons, so keyboard and screen reader work as usual. The server
 * does not know the choice, so the control is invisible until it runs in the browser; without
 * JavaScript it stays that way and the system setting decides.
 *
 * @param props - The component props.
 * @param props.labels - The texts of the group and its options.
 * @returns The rendered control.
 */
export function ThemeSwitch({ labels }: ThemeSwitchProps) {
	const name = useId();
	const current = useSyncExternalStore(subscribeToTheme, getThemePreference, getServerPreference);

	return (
		<fieldset className={`m-0 inline-flex border-0 p-0 ${current ? '' : 'invisible'}`}>
			<legend className="sr-only">{labels.legend}</legend>
			{themePreferences.map((preference) => (
				<label
					key={preference}
					className="text-night-muted has-checked:bg-night-foreground has-checked:text-night has-focus-visible:outline-night-focus flex size-11 cursor-pointer items-center justify-center has-focus-visible:outline-3 has-focus-visible:outline-offset-3 forced-colors:has-checked:bg-[Highlight] forced-colors:has-checked:text-[HighlightText] forced-colors:has-checked:forced-color-adjust-none"
					title={labels[preference]}
				>
					<input
						checked={current === preference}
						className="sr-only"
						name={name}
						onChange={() => {
							chooseTheme(preference);
						}}
						type="radio"
						value={preference}
					/>
					<svg
						aria-hidden="true"
						className="size-5"
						fill="none"
						stroke="currentColor"
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth="2"
						viewBox="0 0 24 24"
					>
						<path d={ICONS[preference]} />
					</svg>
					<span className="sr-only">{labels[preference]}</span>
				</label>
			))}
		</fieldset>
	);
}
