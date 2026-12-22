import type { ComponentProps } from 'react';

import { joinClassNames } from '../lib/class-names.ts';

export interface TextLinkProps extends ComponentProps<'a'> {
	href: string;
	/** Marks a link that leaves the site with an arrow. */
	isExternal?: boolean | undefined;
}

/**
 * A link in or below a text.
 *
 * @param props - The props of a native link and whether it leaves the site.
 * @returns The rendered link.
 */
export function TextLink(props: TextLinkProps) {
	const { children, className, isExternal = false, ...rest } = props;

	return (
		<a
			className={joinClassNames(
				'text-link hover:text-link-hover font-medium underline underline-offset-2',
				className,
			)}
			{...rest}
		>
			{children}
			{isExternal ? <span aria-hidden="true">{' ↗'}</span> : null}
		</a>
	);
}
