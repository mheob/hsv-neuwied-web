import { type ComponentProps, useId } from 'react';

import { FieldMessages } from './field-messages.tsx';
import { getDescribedBy } from './get-described-by.ts';

export type CheckboxFieldProps = Omit<ComponentProps<'input'>, 'type'> & {
	/** What is wrong and how to fix it. Marks the field as invalid. */
	error?: string | undefined;
	hint?: string | undefined;
	label: string;
};

/**
 * A single choice that is on or off. A consent never starts checked.
 *
 * @param props - The props of a native checkbox, the label, the hint and the error.
 * @returns The rendered field.
 */
export function CheckboxField(props: CheckboxFieldProps) {
	const { error, hint, label, ...rest } = props;
	const id = useId();

	return (
		<div className="grid content-start gap-1.5">
			<label className="flex cursor-pointer items-start gap-3">
				<input
					aria-describedby={getDescribedBy(id, { error, hint })}
					aria-invalid={error !== undefined}
					className="accent-selected-border mt-0.5 size-5.5 shrink-0"
					type="checkbox"
					{...rest}
				/>
				<span className="text-foreground">{label}</span>
			</label>
			<FieldMessages error={error} hint={hint} id={id} />
		</div>
	);
}
