import type { ComponentProps } from 'react';

export type ButtonProps = ComponentProps<'button'>;

/**
 * Placeholder component that proves the path from `packages/ui` into the apps.
 *
 * @param props - The props of a native button.
 * @returns The rendered button.
 */
export function Button(props: ButtonProps) {
	return (
		<button
			className="button-label bg-primary text-primary-foreground hover:bg-primary-hover mt-6 cursor-pointer px-6 py-4"
			type="button"
			{...props}
		/>
	);
}
