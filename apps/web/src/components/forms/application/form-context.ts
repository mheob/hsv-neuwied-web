import type { EntryErrors } from '#/application/check-entries.ts';
import type { FieldName, Questions } from '#/application/entries.ts';
import type { TranslationKey } from '#/i18n/types.ts';

/** What every part of the application form needs. */
export interface SectionProps {
	errors: EntryErrors;
	/** Reads the entries again. For changes that do not come from a field, e.g. a removed one. */
	onUpdate: () => void;
	questions: Questions;
	t: (key: TranslationKey) => string;
}

/**
 * Finds the message for a field.
 *
 * @param props - What the part of the form needs.
 * @param props.errors - What is wrong, by field.
 * @param props.t - The translation function.
 * @param name - The name of the field.
 * @returns The message, or `undefined` if the field is fine.
 */
export function getMessage(
	{ errors, t }: Pick<SectionProps, 'errors' | 't'>,
	name: FieldName,
): string | undefined {
	const error = errors[name];

	return error === undefined ? undefined : t(`application.errors.${error}`);
}
