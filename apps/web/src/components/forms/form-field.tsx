import { useId, type ComponentProps, type ReactNode } from 'react';

import { joinClassNames } from './class-names.ts';
import { FieldMessages } from './field-messages.tsx';
import { getDescribedBy } from './get-described-by.ts';

export interface FieldTextProps {
	/** What is wrong and how to fix it. Marks the field as invalid, so leave it out if it is fine. */
	error?: string | undefined;
	/** Help that is always visible. */
	hint?: string | undefined;
	/** Say it here if a field is optional, e.g. „Telefon (freiwillig)“. */
	label: string;
}

export type TextFieldProps = ComponentProps<'input'> & FieldTextProps;
export type TextareaFieldProps = ComponentProps<'textarea'> & FieldTextProps;
export type SelectFieldProps = ComponentProps<'select'> & FieldTextProps;

/** The look of a field. */
export const CONTROL =
	'bg-field text-foreground border-field-border aria-invalid:border-error text-body w-full border px-3 aria-invalid:border-2';

// Grey like a disabled field, but its value still belongs to the form.
const READ_ONLY =
	'read-only:bg-line read-only:border-line read-only:text-foreground-muted read-only:cursor-not-allowed';

interface FieldProps extends FieldTextProps {
	children: ReactNode;
	id: string;
}

/**
 * The label, the hint and the error around a field.
 *
 * @param props - The component props.
 * @param props.children - The field.
 * @param props.error - What is wrong.
 * @param props.hint - Help that is always visible.
 * @param props.id - The id of the field.
 * @param props.label - The label.
 * @returns The rendered field.
 */
export function Field({ children, error, hint, id, label }: Readonly<FieldProps>) {
	return (
		<div className="grid content-start gap-1.5">
			<label className="text-foreground font-medium" htmlFor={id}>
				{label}
			</label>
			{children}
			<FieldMessages error={error} hint={hint} id={id} />
		</div>
	);
}

/**
 * A field for one line of text.
 *
 * @param props - The props of a native input, the label, the hint and the error.
 * @returns The rendered field.
 */
export function TextField(props: TextFieldProps) {
	const { className, error, hint, id, label, ...rest } = props;
	const generatedId = useId();
	const fieldId = id ?? generatedId;

	return (
		<Field error={error} hint={hint} id={fieldId} label={label}>
			<input
				aria-describedby={getDescribedBy(fieldId, { error, hint })}
				aria-invalid={error !== undefined}
				className={joinClassNames(CONTROL, READ_ONLY, 'h-12', className)}
				id={fieldId}
				type="text"
				{...rest}
			/>
		</Field>
	);
}

/**
 * A field for a longer text.
 *
 * @param props - The props of a native textarea, the label, the hint and the error.
 * @returns The rendered field.
 */
export function TextareaField(props: TextareaFieldProps) {
	const { className, error, hint, id, label, ...rest } = props;
	const generatedId = useId();
	const fieldId = id ?? generatedId;

	return (
		<Field error={error} hint={hint} id={fieldId} label={label}>
			<textarea
				aria-describedby={getDescribedBy(fieldId, { error, hint })}
				aria-invalid={error !== undefined}
				className={joinClassNames(CONTROL, 'resize-y py-2.5', className)}
				id={fieldId}
				rows={4}
				{...rest}
			/>
		</Field>
	);
}

/**
 * A field to pick one of many options. For a few options that need an explanation use radio cards.
 *
 * @param props - The props of a native select with its options, the label, the hint and the error.
 * @returns The rendered field.
 */
export function SelectField(props: SelectFieldProps) {
	const { className, error, hint, id, label, ...rest } = props;
	const generatedId = useId();
	const fieldId = id ?? generatedId;

	return (
		<Field error={error} hint={hint} id={fieldId} label={label}>
			<select
				aria-describedby={getDescribedBy(fieldId, { error, hint })}
				aria-invalid={error !== undefined}
				className={joinClassNames(CONTROL, 'h-12', className)}
				id={fieldId}
				{...rest}
			/>
		</Field>
	);
}
