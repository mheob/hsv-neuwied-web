import { type ReactNode, type SubmitEvent, useRef, useState } from 'react';

import { type CoachOption, getCoachChoices, suggestCoach } from '#/application/coaches.ts';
import type { Entries } from '#/application/entries.ts';
import { Button } from '#/components/forms/button.tsx';
import { SelectField } from '#/components/forms/form-field.tsx';
import type { TranslationKey } from '#/i18n/types.ts';

import { sendToCoach } from './send-to-coach.ts';

/** The texts of the section from Sanity. */
export interface CoachTexts {
	button: string;
	/** What happens next, once the application is on its way. */
	success: string;
	title: string;
}

export interface CoachSectionProps {
	/** Tells what the coach receives. */
	children: ReactNode;
	entries: Entries;
	options: readonly CoachOption[];
	pdf: Blob;
	t: (key: TranslationKey) => string;
	texts: CoachTexts;
}

type Status = 'failed' | 'idle' | 'sending' | 'sent';

/**
 * Sends the finished PDF to a coach, for everybody without a printer. Nothing leaves the device before
 * the button is pressed.
 *
 * @param props - The component props.
 * @param props.children - Tells what the coach receives.
 * @param props.entries - The entries the PDF was made from.
 * @param props.options - The teams and groups with an address.
 * @param props.pdf - The application.
 * @param props.t - The texts of the code.
 * @param props.texts - The texts from Sanity.
 * @returns The rendered section.
 */
export function CoachSection({
	children,
	entries,
	options,
	pdf,
	t,
	texts,
}: Readonly<CoachSectionProps>) {
	const choices = getCoachChoices(options, entries);
	const [recipient, setRecipient] = useState(() => suggestCoach(choices, entries) ?? '');
	const [hasError, setHasError] = useState(false);
	const [status, setStatus] = useState<Status>('idle');
	const select = useRef<HTMLSelectElement>(null);

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
		event.preventDefault();
		if (status === 'sending') {
			return;
		}
		if (recipient === '') {
			setHasError(true);
			select.current?.focus();
			return;
		}

		setStatus('sending');
		setStatus((await sendToCoach(pdf, recipient)) ? 'sent' : 'failed');
	}

	return (
		<section aria-labelledby="trainer-titel" className="border-line grid gap-4 border-t pt-8">
			<h3 className="font-display text-heading text-heading-m font-bold" id="trainer-titel">
				{texts.title}
			</h3>
			{status === 'sent' ? null : (
				<form
					className="grid gap-4"
					method="post"
					noValidate
					onSubmit={(event) => {
						void handleSubmit(event);
					}}
				>
					{children}
					<SelectField
						error={hasError ? t('application.coach.groupError') : undefined}
						label={t('application.coach.group')}
						name="recipient"
						onChange={({ target }) => {
							setRecipient(target.value);
							setHasError(false);
						}}
						ref={select}
						required
						value={recipient}
					>
						<option value="">{t('application.choose')}</option>
						{choices.map(({ id, label }) => (
							<option key={id} value={id}>
								{label}
							</option>
						))}
					</SelectField>
					{status === 'failed' ? (
						<p className="text-error font-medium" role="alert">
							{t('application.coach.failed')}
						</p>
					) : null}
					<div>
						<Button aria-disabled={status === 'sending'} type="submit" variant="outline">
							{status === 'sending' ? t('application.coach.sending') : texts.button}
						</Button>
					</div>
				</form>
			)}
			{/* Always in the page, so screen readers notice the new text. */}
			<output className="font-medium">{status === 'sent' ? texts.success : null}</output>
		</section>
	);
}
