import type { ComponentProps } from 'react';

import { joinClassNames } from '../lib/class-names.ts';
import { type ButtonVariant, getButtonClasses } from './button-classes.ts';

interface ButtonStyleProps {
	/** `filled` for the main action, `outline` for the one next to it. */
	variant?: ButtonVariant;
}

export type ButtonProps = ButtonStyleProps & ComponentProps<'button'>;
export type ButtonLinkProps = ButtonStyleProps & ComponentProps<'a'> & { href: string };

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
			className={joinClassNames(getButtonClasses(variant), className)}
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
		<a className={joinClassNames(getButtonClasses(variant), className)} {...rest}>
			{children}
		</a>
	);
}
