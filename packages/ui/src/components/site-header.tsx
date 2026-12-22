import { useId, type ReactNode } from 'react';

import logo from '../assets/logo-white-border.svg?url';
import { joinClassNames } from '../lib/class-names.ts';
import { ButtonLink } from './button.tsx';

export interface NavigationItem {
	href: string;
	/** The page the visitor is on, or the section it belongs to. */
	isCurrent?: boolean;
	label: string;
}

export interface LanguageItem {
	/** The short form, e.g. `DE`. */
	code: string;
	/** The page in this language. Leave it out for the current language. */
	href?: string;
	/** The name in the language itself, e.g. „Deutsch“. */
	name: string;
}

export interface SiteHeaderProps {
	/** The button next to the navigation. Without one the space stays empty. */
	action?: { href: string; label: string } | undefined;
	homeHref: string;
	labels: {
		/** The name of the language list. */
		language: string;
		/** The name of the main navigation. */
		mainNavigation: string;
		/** The name of the button that opens the menu on small screens. */
		menu: string;
	};
	languages: LanguageItem[];
	/**
	 * The control for the theme inside the menu. It has to be an instance of its own: two copies of one
	 * radio group would share their name and uncheck each other.
	 */
	menuThemeControl?: ReactNode;
	navigation: NavigationItem[];
	/** The control for the light and the dark theme in the bar on wide screens. */
	themeControl?: ReactNode;
	/** The two lines next to the logo. */
	wordMark: { name: string; prefix: string };
}

interface LanguageListProps {
	label: string;
	languages: LanguageItem[];
}

function LanguageList({ label, languages }: LanguageListProps) {
	// With a single language there is nothing to choose.
	if (languages.length < 2) {
		return null;
	}

	return (
		<ul aria-label={label} className="text-night-muted flex font-medium">
			{languages.map(({ code, href, name }) => (
				<li key={code}>
					{href === undefined ? (
						<span className="flex min-h-11 min-w-8 items-center justify-center">
							<span aria-hidden="true">{code}</span>
							<span className="sr-only">{name}</span>
						</span>
					) : (
						<a
							className="hover:text-night-foreground flex min-h-11 min-w-11 items-center justify-center underline underline-offset-4"
							href={href}
							hrefLang={code.toLowerCase()}
							lang={code.toLowerCase()}
						>
							<span aria-hidden="true">{code}</span>
							<span className="sr-only">{name}</span>
						</a>
					)}
				</li>
			))}
		</ul>
	);
}

/**
 * The header of every page: logo, main navigation, language, theme and the main action. On small
 * screens the navigation moves into a menu, a native popover: Escape and a click outside close it,
 * and it works without JavaScript.
 *
 * @param props - The component props.
 * @param props.action - The button next to the navigation.
 * @param props.homeHref - The home page in the current language.
 * @param props.labels - The names of the navigation, the menu and the language list.
 * @param props.languages - The languages of the page.
 * @param props.menuThemeControl - The control for the theme inside the menu.
 * @param props.navigation - The main navigation.
 * @param props.themeControl - The control for the theme in the bar.
 * @param props.wordMark - The name of the club next to the logo.
 * @returns The rendered header.
 */
export function SiteHeader({
	action,
	homeHref,
	labels,
	languages,
	menuThemeControl,
	navigation,
	themeControl,
	wordMark,
}: SiteHeaderProps) {
	const menuId = useId();

	return (
		<header className="night-area group/header relative z-10">
			{/* The menu hangs below the bar, so both use the same fixed height. */}
			<div className="page-container flex h-24 items-center gap-4 xl:gap-6">
				{/* The crest is taller than the bar on purpose and hangs over the content below it. */}
				<a
					className="grid h-24 shrink-0 grid-cols-[auto_auto] grid-rows-2 gap-x-3 self-start"
					href={homeHref}
				>
					<img
						alt=""
						className="row-span-2 mt-1 h-26 w-auto max-xl:group-has-[:popover-open]/header:h-22 xl:h-34"
						height="1118"
						src={logo}
						width="923"
					/>
					<span className="eyebrow-small text-night-muted self-end">{wordMark.prefix}</span>
					<span className="font-display text-lead sm:text-heading-m self-start leading-none font-bold">
						{wordMark.name}
					</span>
				</a>
				<nav aria-label={labels.mainNavigation} className="hidden grow xl:block">
					<ul className="flex justify-center gap-4 font-medium 2xl:gap-5">
						{navigation.map(({ href, isCurrent = false, label }) => (
							<li key={href}>
								<a
									aria-current={isCurrent ? 'page' : undefined}
									className={joinClassNames(
										'flex min-h-11 items-center border-y-3 border-t-transparent whitespace-nowrap',
										isCurrent ? 'border-b-white' : 'hover:border-b-blue-400 border-b-transparent',
									)}
									href={href}
								>
									{label}
								</a>
							</li>
						))}
					</ul>
				</nav>
				<div className="ml-auto flex shrink-0 items-center gap-4 xl:ml-0">
					<div className="hidden items-center gap-4 xl:flex">
						<LanguageList label={labels.language} languages={languages} />
						{themeControl}
					</div>
					{action === undefined ? null : (
						<div className="hidden md:block">
							<ButtonLink href={action.href}>{action.label}</ButtonLink>
						</div>
					)}
					<button
						aria-label={labels.menu}
						className="hover:bg-night-raised flex size-12 cursor-pointer items-center justify-center border-2 border-white xl:hidden"
						popoverTarget={menuId}
						type="button"
					>
						<svg
							aria-hidden="true"
							className="size-6"
							fill="none"
							stroke="currentColor"
							strokeLinecap="round"
							strokeWidth="2.5"
							viewBox="0 0 24 24"
						>
							<path
								className="group-has-[:popover-open]/header:hidden"
								d="M4 7h16M4 12h16M4 17h16"
							/>
							<path
								className="hidden group-has-[:popover-open]/header:block"
								d="m6 6 12 12M18 6 6 18"
							/>
						</svg>
					</button>
				</div>
			</div>
			<div
				className="night-area border-night-raised absolute inset-x-0 top-24 bottom-auto m-0 min-h-[calc(100dvh-6rem)] w-full max-w-none border-t-2 xl:hidden"
				id={menuId}
				popover="auto"
			>
				<div className="page-container grid gap-6 pt-2 pb-8">
					<nav aria-label={labels.mainNavigation}>
						<ul className="text-lead font-medium">
							{navigation.map(({ href, isCurrent = false, label }) => (
								<li key={href} className="border-night-raised border-b">
									<a
										aria-current={isCurrent ? 'page' : undefined}
										className={joinClassNames(
											'hover:bg-night-raised flex min-h-14 items-center border-l-4 pl-3',
											isCurrent ? 'border-l-white' : 'border-l-transparent',
										)}
										href={href}
									>
										{label}
									</a>
								</li>
							))}
						</ul>
					</nav>
					{action === undefined ? null : (
						<div className="grid md:hidden">
							<ButtonLink href={action.href}>{action.label}</ButtonLink>
						</div>
					)}
					<div className="flex items-center justify-between gap-4 empty:hidden">
						<LanguageList label={labels.language} languages={languages} />
						{menuThemeControl}
					</div>
				</div>
			</div>
		</header>
	);
}
