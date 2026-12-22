import type { ComponentProps } from 'react';

import { joinClassNames } from '../lib/class-names.ts';
import { type ButtonVariant, getButtonClasses } from './button-classes.ts';

interface ButtonStyleProps {
	/** `filled` for the main action, `outline` for the one next to it. */
	variant?: ButtonVariant;
}

export type ButtonLinkProps = ButtonStyleProps & ComponentProps<'a'> & { href: string };

/**
 * A link to another page or section that looks like a button.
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
