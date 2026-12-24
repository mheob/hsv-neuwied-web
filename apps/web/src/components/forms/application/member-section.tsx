import { maxLength } from '#/application/check-entries.ts';
import { entryNow, formatDate, getEntryMonths } from '#/application/dates.ts';
import { genders } from '#/application/entries.ts';
import { SelectField, TextField } from '#/components/forms/form-field.tsx';

import { getMessage, type SectionProps } from './form-context.ts';
import { FormSection } from './form-section.tsx';
import { PlaceFields } from './place-fields.tsx';

interface MemberSectionProps extends SectionProps {
	today: string;
}

/**
 * Who becomes a member.
 *
 * @param props - What every part of the form needs, and the current day.
 * @returns The rendered part.
 */
export function MemberSection(props: Readonly<MemberSectionProps>) {
	const { t, today } = props;

	return (
		<FormSection title={t('application.member.title')}>
			<div className="grid gap-4 sm:grid-cols-2">
				<TextField
					autoComplete="given-name"
					error={getMessage(props, 'firstName')}
					label={t('application.member.firstName')}
					maxLength={maxLength}
					name="firstName"
					required
				/>
				<TextField
					autoComplete="family-name"
					error={getMessage(props, 'lastName')}
					label={t('application.member.lastName')}
					maxLength={maxLength}
					name="lastName"
					required
				/>
				<TextField
					autoComplete="bday"
					error={getMessage(props, 'birthDate')}
					label={t('application.member.birthDate')}
					max={today}
					min="1900-01-01"
					name="birthDate"
					required
					type="date"
				/>
				<SelectField
					defaultValue=""
					error={getMessage(props, 'gender')}
					hint={t('application.member.genderHint')}
					label={t('application.member.gender')}
					name="gender"
					required
				>
					<option value="">{t('application.choose')}</option>
					{genders.map((gender) => (
						<option key={gender} value={gender}>
							{t(`application.genders.${gender}`)}
						</option>
					))}
				</SelectField>
				<div className="sm:col-span-2">
					<TextField
						autoComplete="street-address"
						error={getMessage(props, 'street')}
						label={t('application.member.street')}
						maxLength={maxLength}
						name="street"
						required
					/>
				</div>
				<PlaceFields
					{...props}
					hasAutoComplete
					names={{ city: 'city', postalCode: 'postalCode' }}
				/>
				<TextField
					autoComplete="email"
					error={getMessage(props, 'email')}
					hint={t('application.member.emailHint')}
					label={t('application.member.email')}
					maxLength={maxLength}
					name="email"
					required
					type="email"
				/>
				<TextField
					autoComplete="tel"
					error={getMessage(props, 'phone')}
					label={t('application.member.phone')}
					maxLength={maxLength}
					name="phone"
					type="tel"
				/>
				<SelectField
					defaultValue={entryNow}
					error={getMessage(props, 'entryMonth')}
					label={t('application.member.entryMonth')}
					name="entryMonth"
					required
				>
					<option value={entryNow}>{t('application.member.entryNow')}</option>
					{getEntryMonths(today).map((month) => (
						<option key={month} value={month}>
							{formatDate(month)}
						</option>
					))}
				</SelectField>
			</div>
			<p className="text-small text-foreground-muted">
				{t('application.member.placeSource')}{' '}
				<a className="underline" href="https://www.geonames.org/" rel="noreferrer" target="_blank">
					GeoNames
				</a>
				{', '}
				<a
					className="underline"
					href="https://creativecommons.org/licenses/by/4.0/"
					rel="noreferrer"
					target="_blank"
				>
					CC BY 4.0
				</a>
			</p>
		</FormSection>
	);
}
