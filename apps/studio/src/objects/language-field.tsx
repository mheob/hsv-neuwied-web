import type { ReactNode } from 'react';
import type { FieldProps } from 'sanity';

import { hasLanguageLabels } from '../lib/languages.ts';

/**
 * The field of one language inside a translated field. As long as editors see only one language, it
 * drops the label „Deutsch“, so a translated field looks like a plain one.
 *
 * @param props - The field props of the Studio.
 * @returns The rendered field.
 */
export function LanguageField(props: FieldProps): ReactNode {
	return hasLanguageLabels ? props.renderDefault(props) : props.children;
}
