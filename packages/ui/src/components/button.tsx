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
			className="bg-primary text-primary-foreground mt-6 rounded-md px-4 py-2 font-medium"
			type="button"
			{...props}
		/>
	);
}
