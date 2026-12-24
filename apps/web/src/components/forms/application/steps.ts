import type { Entries, Questions } from '#/application/entries.ts';

/** The parts of the application, in the order they are asked. */
export const allSteps = [
	'member',
	'guardians',
	'membership',
	'pass',
	'transfer',
	'account',
	'consents',
] as const;

export type Step = (typeof allSteps)[number];

/**
 * Lists the steps an application needs.
 *
 * @param questions - Which questions the form asks.
 * @returns The steps in their order.
 */
export function getSteps(questions: Questions): Step[] {
	const conditions: Partial<Record<Step, boolean>> = {
		account: questions.asksAccount,
		guardians: questions.isMinor,
		pass: questions.asksPass,
		transfer: questions.asksTransfer,
	};

	return allSteps.filter((step) => conditions[step] ?? true);
}

/**
 * Lists the steps that the entries rule out. A step that is still open because its question comes
 * later is not among them.
 *
 * @param entries - The entries so far.
 * @param questions - Which questions the form asks.
 * @returns The steps that will be skipped.
 */
export function getSkippedSteps(entries: Entries, questions: Questions): Step[] {
	const { birthDate = '', department, passKind, status, wantsPass } = entries;
	const hasNoPass = (department !== undefined && department !== 'football') || status === 'passive';
	const isSkipped: Partial<Record<Step, boolean>> = {
		account: !questions.asksAccount,
		guardians: birthDate !== '' && !questions.isMinor,
		pass: hasNoPass,
		transfer: hasNoPass || wantsPass === 'no' || passKind === 'first',
	};

	return allSteps.filter((step) => isSkipped[step] ?? false);
}
