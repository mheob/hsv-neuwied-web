import { useState } from 'react';

import { maxLength } from '#/application/check-entries.ts';
import { formatIban, isIban, normalizeIban } from '#/application/iban.ts';
import { CheckboxField } from '#/components/forms/checkbox-field.tsx';
import { TextField } from '#/components/forms/form-field.tsx';

import { getMessage, type SectionProps } from './form-context.ts';
import { FormSection } from './form-section.tsx';
import { PlaceFields } from './place-fields.tsx';

interface AccountSectionProps extends SectionProps {
	/** The bank that belongs to the IBAN, if it is known. */
	bank: string | undefined;
	iban: string;
}

/**
 * The account for the direct debit. The IBAN is checked as soon as somebody leaves the field.
 *
 * @param props - What every part of the form needs, the IBAN and its bank.
 * @returns The rendered part.
 */
export function AccountSection(props: Readonly<AccountSectionProps>) {
	const { bank, iban, questions, t } = props;
	const [typedBank, setTypedBank] = useState('');
	const [hasLeftIban, setHasLeftIban] = useState(false);
	const isWrong = hasLeftIban && iban !== '' && !isIban(normalizeIban(iban));

	return (
		<FormSection hint={t('application.account.hint')} title={t('application.account.title')}>
			<div className="grid gap-4 sm:grid-cols-2">
				<TextField
					autoComplete="off"
					error={getMessage(props, 'holder')}
					label={t('application.account.holder')}
					maxLength={maxLength}
					name="holder"
					required
				/>
				<TextField
					autoCapitalize="characters"
					autoComplete="off"
					error={isWrong ? t('application.errors.iban') : getMessage(props, 'iban')}
					label={t('application.account.iban')}
					maxLength={50}
					name="iban"
					onInput={({ currentTarget: field }) => {
						// The spaces come by themselves. The cursor stays behind the character that was typed.
						const cursor = field.selectionStart ?? field.value.length;
						const before = formatIban(field.value.slice(0, cursor));
						field.value = formatIban(field.value);
						field.setSelectionRange(before.length, before.length);
					}}
					onBlur={() => {
						setHasLeftIban(true);
					}}
					required
					spellCheck={false}
				/>
				<div className="sm:col-span-2">
					<TextField
						autoComplete="off"
						error={getMessage(props, 'bank')}
						hint={t(
							bank === undefined ? 'application.account.bankHint' : 'application.account.bankFound',
						)}
						label={t('application.account.bank')}
						maxLength={maxLength}
						name="bank"
						onChange={(event) => {
							setTypedBank(event.target.value);
						}}
						readOnly={bank !== undefined}
						required
						value={bank ?? typedBank}
					/>
				</div>
			</div>
			<CheckboxField
				defaultChecked
				label={t('application.account.sameAddress')}
				name="holderHasSameAddress"
			/>
			{questions.asksHolderAddress ? (
				<div className="grid gap-4 sm:grid-cols-2">
					<div className="sm:col-span-2">
						<TextField
							autoComplete="off"
							error={getMessage(props, 'holderStreet')}
							label={t('application.member.street')}
							maxLength={maxLength}
							name="holderStreet"
							required
						/>
					</div>
					<PlaceFields {...props} names={{ city: 'holderCity', postalCode: 'holderPostalCode' }} />
				</div>
			) : null}
		</FormSection>
	);
}
