import { departments, membershipKinds, statuses } from '#/application/entries.ts';
import { CheckboxField } from '#/components/forms/checkbox-field.tsx';
import { RadioCardGroup } from '#/components/forms/radio-card-group.tsx';

import { getMessage, type SectionProps } from './form-context.ts';
import { FormSection } from './form-section.tsx';
import { RelativeFields } from './relative-fields.tsx';

/**
 * The department, the kind of membership, the family and the discounts.
 *
 * @param props - What every part of the form needs.
 * @returns The rendered part.
 */
export function MembershipSection(props: Readonly<SectionProps>) {
	const { questions, t } = props;

	return (
		<FormSection title={t('application.membership.title')}>
			<RadioCardGroup
				error={getMessage(props, 'department')}
				isCompact
				legend={t('application.membership.department')}
				name="department"
				options={departments.map((value) => ({
					label: t(`application.departments.${value}`),
					value,
				}))}
				required
			/>
			<RadioCardGroup
				error={getMessage(props, 'status')}
				isCompact
				legend={t('application.membership.status')}
				name="status"
				options={statuses.map((value) => ({
					description: value === 'passive' ? t('application.statuses.passiveHint') : undefined,
					label: t(`application.statuses.${value}`),
					value,
				}))}
				required
			/>
			<RadioCardGroup
				error={getMessage(props, 'kind')}
				isCompact
				legend={t('application.membership.kind')}
				name="kind"
				options={membershipKinds.map((value) => ({
					description: value === 'family' ? t('application.kinds.familyHint') : undefined,
					label: t(`application.kinds.${value}`),
					value,
				}))}
				required
			/>
			{questions.asksRelatives ? <RelativeFields {...props} /> : null}
			<fieldset className="grid min-w-0 gap-3">
				<legend className="text-foreground mb-1.5 font-medium">
					{t('application.membership.discountTitle')}
				</legend>
				{questions.asksDiscountStudent ? (
					<CheckboxField
						label={t('application.membership.discountStudent')}
						name="discountStudent"
					/>
				) : null}
				<CheckboxField label={t('application.membership.discountVoucher')} name="discountVoucher" />
				<p className="text-small text-foreground-muted">
					{t('application.membership.discountHint')}
				</p>
			</fieldset>
		</FormSection>
	);
}
