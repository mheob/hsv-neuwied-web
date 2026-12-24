import { useId, type ChangeEventHandler } from 'react';

import { joinClassNames } from './class-names.ts';
import { FieldMessages } from './field-messages.tsx';
import { getDescribedBy } from './get-described-by.ts';

export interface RadioCardOption {
	description?: string | undefined;
	label: string;
	value: string;
}

export interface RadioCardGroupProps {
	/** The option picked at the start. */
	defaultValue?: string;
	/** What is wrong and how to fix it. Marks the group as invalid. */
	error?: string | undefined;
	hint?: string;
	/** For a question inside a longer form: a small question with the options side by side. */
	isCompact?: boolean;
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
 * @param props.isCompact - Whether the group is one question of a longer form.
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
	isCompact = false,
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
			<legend
				className={
					isCompact
						? 'text-foreground mb-1.5 font-medium'
						: 'font-display text-heading text-heading-m mb-2.5 font-bold'
				}
			>
				{legend}
			</legend>
			<div className={joinClassNames('grid gap-2.5', isCompact && 'sm:grid-cols-2')}>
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
			</div>
			<FieldMessages error={error} hint={hint} id={id} />
		</fieldset>
	);
}
