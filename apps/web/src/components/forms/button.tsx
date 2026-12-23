import type { ComponentProps } from 'react';

import { type ButtonVariant, getButtonClasses } from '#/components/base/button-classes.ts';

import { joinClassNames } from './class-names.ts';

export type ButtonProps = ComponentProps<'button'> & {
	/** `filled` for the main action, `outline` for the one next to it. */
	variant?: ButtonVariant;
};

/**
 * A button that does something on the page. For a link that looks the same use `button-link.astro`.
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
