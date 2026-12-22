import { Stack, Text } from '@sanity/ui';
import type { ReactNode } from 'react';
import type { FieldProps } from 'sanity';

import { hasLanguageLabels } from '../lib/languages.ts';

/**
 * The field of one language inside a translated field. As long as editors see only one language, it
 * drops the label „Deutsch“, so a translated field looks like a plain one. The label also carries
 * the errors, so they move below the input.
 *
 * @param props - The field props of the Studio.
 * @returns The rendered field.
 */
export function LanguageField(props: FieldProps): ReactNode {
	if (hasLanguageLabels) {
		return props.renderDefault(props);
	}
	const errors = props.validation.filter(({ level }) => level === 'error');

	return (
		<Stack gap={3}>
			{props.children}
			{errors.map(({ message }) => (
				<Text key={message} role="alert" size={1}>
					{message}
				</Text>
			))}
		</Stack>
	);
}
