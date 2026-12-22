import type { ComponentProps } from 'react';

import { joinClassNames } from '../lib/class-names.ts';

export type ButtonVariant = 'filled' | 'outline';

interface ButtonStyleProps {
	/** `filled` for the main action, `outline` for the one next to it. */
	variant?: ButtonVariant;
}

export type ButtonProps = ButtonStyleProps & ComponentProps<'button'>;
export type ButtonLinkProps = ButtonStyleProps & ComponentProps<'a'> & { href: string };

const BASE =
	'button-label inline-flex min-h-13 cursor-pointer items-center justify-center border-2 px-6 py-3 text-center no-underline disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS: Record<ButtonVariant, string> = {
	filled:
		'border-primary bg-primary text-primary-foreground not-disabled:hover:border-primary-hover not-disabled:hover:bg-primary-hover',
	outline: 'border-primary text-heading not-disabled:hover:bg-selected',
};

/**
 * A button that does something on the page. For a link that looks the same use {@link ButtonLink}.
 *
 * @param props - The props of a native button and the variant.
 * @returns The rendered button.
 */
export function Button(props: ButtonProps) {
	const { className, variant = 'filled', ...rest } = props;

	return (
		<button
			className={joinClassNames(BASE, VARIANTS[variant], className)}
			type="button"
			{...rest}
		/>
	);
}

/**
 * A link to another page or section that looks like a {@link Button}.
 *
 * @param props - The props of a native link and the variant.
 * @returns The rendered link.
 */
export function ButtonLink(props: ButtonLinkProps) {
	const { children, className, variant = 'filled', ...rest } = props;

	return (
		<a className={joinClassNames(BASE, VARIANTS[variant], className)} {...rest}>
			{children}
		</a>
	);
}
