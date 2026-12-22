import type { ComponentProps } from 'react';

import { joinClassNames } from '../lib/class-names.ts';

export interface FilterChipProps extends Omit<ComponentProps<'button'>, 'aria-pressed' | 'type'> {
	/** Whether the filter is on. */
	isSelected: boolean;
}

/**
 * A toggle that filters a list, e.g. the ages of the offer finder. Put several into an element with
 * `role="group"` and a name.
 *
 * @param props - The props of a native button and the state.
 * @returns The rendered chip.
 */
export function FilterChip(props: FilterChipProps) {
	const { className, isSelected, ...rest } = props;

	return (
		<button
			aria-pressed={isSelected}
			className={joinClassNames(
				'button-label border-primary min-h-13 cursor-pointer border-2 px-5 py-3',
				isSelected
					? 'bg-primary text-primary-foreground'
					: 'bg-background text-heading hover:bg-selected',
				className,
			)}
			type="button"
			{...rest}
		/>
	);
}
