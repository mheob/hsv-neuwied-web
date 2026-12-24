import { useId, useState } from 'react';
import { flushSync } from 'react-dom';

import { associations, homeAssociation } from '#/application/associations.ts';
import { maxLength } from '#/application/check-entries.ts';
import { countries, countryKeywords, homeCountry } from '#/application/countries.ts';
import { answers, deregistrationDates, passKinds } from '#/application/entries.ts';
import { CheckboxField } from '#/components/forms/checkbox-field.tsx';
import { ComboboxField } from '#/components/forms/combobox-field.tsx';
import { FieldMessages } from '#/components/forms/field-messages.tsx';
import { SelectField, TextField } from '#/components/forms/form-field.tsx';
import { getDescribedBy } from '#/components/forms/get-described-by.ts';
import { RadioCardGroup } from '#/components/forms/radio-card-group.tsx';

import { getMessage, type SectionProps } from './form-context.ts';
import { FormSection } from './form-section.tsx';

/**
 * The details about the former club.
 *
 * @param props - What every part of the form needs.
 * @returns The rendered part.
 */
export function TransferSection(props: Readonly<SectionProps>) {
	const { questions, t } = props;

	return (
		<FormSection title={t('application.pass.transferTitle')}>
			<div className="grid gap-4 sm:grid-cols-2">
				<TextField
					autoComplete="off"
					error={getMessage(props, 'formerClub')}
					label={t('application.pass.club')}
					maxLength={maxLength}
					name="formerClub"
					required
				/>
				<SelectField
					defaultValue={homeAssociation}
					error={getMessage(props, 'formerAssociation')}
					label={t('application.pass.association')}
					name="formerAssociation"
					required
				>
					{associations.map((name) => (
						<option key={name} value={name}>
							{name}
						</option>
					))}
				</SelectField>
				<TextField
					autoComplete="off"
					error={getMessage(props, 'lastMatch')}
					hint={t('application.pass.lastMatchHint')}
					label={t('application.pass.lastMatch')}
					name="lastMatch"
					type="date"
				/>
				<TextField
					autoComplete="off"
					error={getMessage(props, 'suspension')}
					label={t('application.pass.suspension')}
					maxLength={maxLength}
					name="suspension"
				/>
			</div>
			<RadioCardGroup
				error={getMessage(props, 'deregisters')}
				hint={t('application.pass.deregisterHint')}
				isCompact
				legend={t('application.pass.deregister')}
				name="deregisters"
				options={answers.map((value) => ({ label: t(`application.answers.${value}`), value }))}
				required
			/>
			{questions.asksDeregistrationDate ? (
				<RadioCardGroup
					error={getMessage(props, 'deregistersFrom')}
					isCompact
					legend={t('application.pass.deregisterFrom')}
					name="deregistersFrom"
					options={deregistrationDates.map((value) => ({
						label: t(`application.pass.deregisterDates.${value}`),
						value,
					}))}
					required
				/>
			) : null}
		</FormSection>
	);
}

const countryOptions = countries.map((name) => ({
	keywords: countryKeywords[name],
	label: name,
	value: name,
}));

function PassFields(props: Readonly<SectionProps>) {
	const { onUpdate, questions, t } = props;
	const [nationality, setNationality] = useState(homeCountry);
	const id = useId();
	const photoError = getMessage(props, 'passPhotoByClub');
	const photoHint = t('application.pass.photoHint');

	return (
		<>
			<div className="grid gap-4 sm:grid-cols-2">
				<ComboboxField
					emptyText={t('application.pass.nationalityEmpty')}
					error={getMessage(props, 'nationality')}
					hint={t('application.pass.nationalityHint')}
					label={t('application.pass.nationality')}
					name="nationality"
					onChange={(value) => {
						flushSync(() => {
							setNationality(value);
						});
						onUpdate();
					}}
					options={countryOptions}
					value={nationality}
				/>
				<TextField
					autoComplete="off"
					error={getMessage(props, 'birthPlace')}
					label={t(
						questions.needsBirthPlace
							? 'application.pass.birthPlace'
							: 'application.pass.birthPlaceOptional',
					)}
					maxLength={maxLength}
					name="birthPlace"
					required={questions.needsBirthPlace}
				/>
				<div className="sm:col-span-2">
					<TextField
						autoComplete="off"
						error={getMessage(props, 'formerResidence')}
						label={t('application.pass.formerResidence')}
						maxLength={maxLength}
						name="formerResidence"
					/>
				</div>
			</div>
			<RadioCardGroup
				error={getMessage(props, 'passKind')}
				isCompact
				legend={t('application.pass.kind')}
				name="passKind"
				options={passKinds.map((value) => ({
					description: t(`application.pass.kinds.${value}Hint`),
					label: t(`application.pass.kinds.${value}`),
					value,
				}))}
				required
			/>
			<fieldset
				aria-describedby={getDescribedBy(id, { error: photoError, hint: photoHint })}
				className="grid min-w-0 gap-3"
			>
				<legend className="text-foreground mb-1.5 font-medium">
					{t('application.pass.photoTitle')}
				</legend>
				<CheckboxField
					aria-invalid={photoError !== undefined}
					label={t('application.pass.photoByClub')}
					name="passPhotoByClub"
				/>
				<CheckboxField
					aria-invalid={photoError !== undefined}
					label={t('application.pass.photoOwn')}
					name="passPhotoOwn"
				/>
				<FieldMessages error={photoError} hint={photoHint} id={id} />
			</fieldset>
			<fieldset className="grid min-w-0 gap-3">
				<legend className="text-foreground mb-1.5 font-medium">
					{t('application.pass.consentTitle')}
				</legend>
				<CheckboxField label={t('application.pass.photoPublic')} name="passPhotoPublic" />
				{questions.isUnder16 ? (
					<CheckboxField label={t('application.pass.namePublic')} name="passNamePublic" />
				) : null}
			</fieldset>
		</>
	);
}

/**
 * The details the football association needs for a player pass.
 *
 * @param props - What every part of the form needs.
 * @returns The rendered part.
 */
export function PassSection(props: Readonly<SectionProps>) {
	const { questions, t } = props;

	return (
		<FormSection title={t('application.pass.title')}>
			<RadioCardGroup
				error={getMessage(props, 'wantsPass')}
				isCompact
				legend={t('application.pass.wants')}
				name="wantsPass"
				options={answers.map((value) => ({ label: t(`application.answers.${value}`), value }))}
				required
			/>
			{questions.asksPassDetails ? <PassFields {...props} /> : null}
		</FormSection>
	);
}
