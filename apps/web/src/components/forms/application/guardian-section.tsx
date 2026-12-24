import { maxLength } from '#/application/check-entries.ts';
import { CheckboxField } from '#/components/forms/checkbox-field.tsx';
import { TextField } from '#/components/forms/form-field.tsx';

import { getMessage, type SectionProps } from './form-context.ts';
import { FormSection } from './form-section.tsx';

/**
 * Who fills in the form for somebody under 18.
 *
 * @param props - What every part of the form needs.
 * @returns The rendered part.
 */
export function GuardianSection(props: Readonly<SectionProps>) {
	const { t } = props;

	return (
		<FormSection hint={t('application.guardians.hint')} title={t('application.guardians.title')}>
			<CheckboxField
				error={getMessage(props, 'isGuardian')}
				label={t('application.guardians.confirm')}
				name="isGuardian"
				required
			/>
			<div className="grid gap-4 sm:grid-cols-2">
				<TextField
					autoComplete="off"
					error={getMessage(props, 'guardian1Name')}
					label={t('application.guardians.name1')}
					maxLength={maxLength}
					name="guardian1Name"
					required
				/>
				<TextField
					autoComplete="off"
					error={getMessage(props, 'guardian2Name')}
					hint={t('application.guardians.name2Hint')}
					label={t('application.guardians.name2')}
					maxLength={maxLength}
					name="guardian2Name"
				/>
			</div>
		</FormSection>
	);
}
