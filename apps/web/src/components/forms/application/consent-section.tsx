import { CheckboxField } from '#/components/forms/checkbox-field.tsx';

import type { SectionProps } from './form-context.ts';
import { FormSection } from './form-section.tsx';

/**
 * The consents to the publication of photos. They are voluntary, so none starts checked.
 *
 * @param props - What every part of the form needs.
 * @param props.questions - Which questions the form asks.
 * @param props.t - The translation function.
 * @returns The rendered part.
 */
export function ConsentSection({ questions, t }: Readonly<SectionProps>) {
	return (
		<FormSection hint={t('application.consents.hint')} title={t('application.consents.title')}>
			<CheckboxField label={t('application.consents.portraits')} name="consentPortraits" />
			<CheckboxField label={t('application.consents.advertising')} name="consentAdvertising" />
			{questions.isMinor ? (
				<>
					<CheckboxField
						label={t('application.consents.childInFocus')}
						name="consentChildInFocus"
					/>
					<CheckboxField label={t('application.consents.childName')} name="consentChildName" />
				</>
			) : null}
		</FormSection>
	);
}
