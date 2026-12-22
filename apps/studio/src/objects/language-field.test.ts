import { ThemeProvider } from '@sanity/ui';
import { buildTheme } from '@sanity/ui/theme';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { FieldProps } from 'sanity';
import { describe, expect, it } from 'vite-plus/test';

import { LanguageField } from './language-field.tsx';

function render(validation: FieldProps['validation']): string {
	// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the rest is not read
	const props = { children: 'Eingabefeld', validation } as FieldProps;

	return renderToStaticMarkup(
		createElement(ThemeProvider, { theme: buildTheme() }, createElement(LanguageField, props)),
	);
}

describe('field of a single visible language', () => {
	it('names an error below the input', () => {
		const markup = render([
			{ level: 'error', message: 'Der Name ist erforderlich.', path: ['de'] },
		]);

		expect(markup).toMatch(/Eingabefeld.*role="alert".*Der Name ist erforderlich\./u);
	});

	it('shows only the input without an error', () => {
		const markup = render([{ level: 'warning', message: 'Recht lang.', path: ['de'] }]);

		expect(markup).toContain('Eingabefeld');
		expect(markup).not.toContain('Recht lang.');
	});
});
