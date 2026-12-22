import { useId, type ChangeEventHandler } from 'react';

import { getDescribedBy } from '../lib/get-described-by.ts';
import { FieldMessages } from './field-messages.tsx';

export interface RadioCardOption {
	description?: string;
	label: string;
	value: string;
}

export interface RadioCardGroupProps {
	/** The option picked at the start. */
	defaultValue?: string;
	/** What is wrong and how to fix it. Marks the group as invalid. */
	error?: string;
	hint?: string;
	/** The question the options answer. */
	legend: string;
	/** The name of the value in the form. */
	name: string;
	onChange?: ChangeEventHandler<HTMLInputElement>;
	options: RadioCardOption[];
	required?: boolean;
}

/**
 * A choice between a few options, each with room for an explanation.
 *
 * @param props - The component props.
 * @param props.defaultValue - The option picked at the start.
 * @param props.error - The error message.
 * @param props.hint - The help text.
 * @param props.legend - The question.
 * @param props.name - The name in the form.
 * @param props.onChange - Called when an option is picked.
 * @param props.options - The options.
 * @param props.required - Whether an option has to be picked.
 * @returns The rendered group.
 */
export function RadioCardGroup({
	defaultValue,
	error,
	hint,
	legend,
	name,
	onChange,
	options,
	required = false,
}: RadioCardGroupProps) {
	const id = useId();

	return (
		<fieldset
			aria-describedby={getDescribedBy(id, { error, hint })}
			aria-invalid={error !== undefined}
			className="grid min-w-0 gap-2.5"
			role="radiogroup"
		>
			<legend className="font-display text-heading text-heading-m mb-2.5 font-bold">
				{legend}
			</legend>
			{options.map(({ description, label, value }) => (
				<label
					key={value}
					className="border-field-border bg-field has-checked:border-selected-border has-checked:bg-selected flex cursor-pointer items-start gap-3 border-2 px-4 py-3.5"
				>
					<input
						className="accent-selected-border mt-0.5 size-5.5 shrink-0"
						defaultChecked={value === defaultValue}
						name={name}
						onChange={onChange}
						required={required}
						type="radio"
						value={value}
					/>
					<span>
						<span className="text-foreground block font-semibold">{label}</span>
						{description === undefined ? null : (
							<span className="text-foreground-muted block">{description}</span>
						)}
					</span>
				</label>
			))}
			<FieldMessages error={error} hint={hint} id={id} />
		</fieldset>
	);
}
