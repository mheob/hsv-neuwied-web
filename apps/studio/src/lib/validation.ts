import type { CustomValidatorResult } from 'sanity';

/** Every mail address on the site belongs to the club, never to a private person. */
const clubEmailPattern = /^[\w.+-]+@hsv-neuwied\.de$/iu;

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/u;

function getGerman(value: unknown): unknown {
	return typeof value === 'object' && value !== null && 'de' in value ? value.de : undefined;
}

/**
 * Builds the validator of a required translated field. Only German has to be filled in, because the
 * site falls back to it.
 *
 * @param message - The message for the editor.
 * @returns The validator for `Rule.custom`.
 */
export function requireGerman(message: string): (value: unknown) => CustomValidatorResult {
	return (value) => {
		const german = getGerman(value);
		const isFilled =
			typeof german === 'string'
				? german.trim() !== ''
				: Array.isArray(german) && german.length > 0;

		return isFilled ? true : { message, path: ['de'] };
	};
}

/**
 * Checks that a mail address belongs to the club. An empty field passes.
 *
 * @param value - The mail address.
 * @returns `true` or the message for the editor.
 */
export function validateClubEmail(value: string | undefined): string | true {
	return value === undefined || clubEmailPattern.test(value)
		? true
		: 'Bitte eine Vereinsadresse eintragen (…@hsv-neuwied.de), keine private.';
}

/**
 * Checks a time of day. An empty field passes, `Rule.required()` covers it.
 *
 * @param value - The time.
 * @returns `true` or the message for the editor.
 */
export function validateTime(value: string | undefined): string | true {
	return value === undefined || timePattern.test(value)
		? true
		: 'Bitte die Uhrzeit als HH:MM eintragen, z. B. 17:30.';
}

/**
 * Checks that a training ends after it starts. Incomplete or malformed times pass, their own fields
 * report them.
 *
 * @param value - The training time.
 * @returns `true` or the message for the editor.
 */
export function validateTimeRange(
	value: { endTime?: string; startTime?: string } | undefined,
): CustomValidatorResult {
	const { endTime, startTime } = value ?? {};
	if (endTime === undefined || startTime === undefined) {
		return true;
	}
	if (!timePattern.test(endTime) || !timePattern.test(startTime)) {
		return true;
	}

	return endTime > startTime
		? true
		: { message: 'Das Ende muss nach dem Beginn liegen.', path: ['endTime'] };
}
