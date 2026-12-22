import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import { Button } from './button.tsx';
import { SelectField, TextareaField, TextField } from './form-field.tsx';
import { RadioCardGroup } from './radio-card-group.tsx';

function render(node: ReactNode): string {
	return renderToStaticMarkup(node);
}

// Reads an attribute of the first element with the given tag; empty if there is none.
function getAttribute(html: string, tag: string, name: string): string {
	return new RegExp(`<${tag}[^>]*? ${name}="([^"]*)"`, 'u').exec(html)?.[1] ?? '';
}

interface FieldTexts {
	error?: string;
	hint?: string;
	id?: string;
	label: string;
}

describe(Button, () => {
	it('does not submit a form by accident', () => {
		const button = render(createElement(Button));
		const submit = render(createElement(Button, { type: 'submit' }));

		expect(getAttribute(button, 'button', 'type')).toBe('button');
		expect(getAttribute(submit, 'button', 'type')).toBe('submit');
	});
});

describe.each([
	['input', (props: FieldTexts) => createElement(TextField, props)],
	['textarea', (props: FieldTexts) => createElement(TextareaField, props)],
	['select', (props: FieldTexts) => createElement(SelectField, props)],
] as const)('%s field', (tag, createField) => {
	it('connects the label, the hint and the error', () => {
		const html = render(
			createField({
				error: 'Fehlt',
				hint: 'Hilfe',
				id: 'x',
				label: 'Name',
			}),
		);

		expect(getAttribute(html, 'label', 'for')).toBe('x');
		expect(getAttribute(html, tag, 'id')).toBe('x');
		expect(getAttribute(html, tag, 'aria-describedby')).toBe('x-error x-hint');
		expect(html).toMatch(/id="x-hint">Hilfe<.*id="x-error">.*Fehlt</u);
	});

	it('marks an error as invalid', () => {
		const html = render(createField({ error: 'Fehlt', label: 'Name' }));

		expect(getAttribute(html, tag, 'aria-invalid')).toBe('true');
	});

	it('is valid and has no description without messages', () => {
		const html = render(createField({ label: 'Name' }));

		expect(getAttribute(html, tag, 'aria-describedby')).toBe('');
		expect(getAttribute(html, tag, 'aria-invalid')).toBe('false');
		expect(getAttribute(html, 'label', 'for')).toBe(getAttribute(html, tag, 'id'));
	});
});

describe(RadioCardGroup, () => {
	it('names the group, describes the error and picks the default', () => {
		const html = render(
			createElement(RadioCardGroup, {
				defaultValue: 'b',
				error: 'Bitte wähle aus.',
				legend: 'Welcher Antrag?',
				name: 'kind',
				options: [
					{ label: 'A', value: 'a' },
					{ description: 'Mit Foto', label: 'B', value: 'b' },
				],
			}),
		);

		expect(html).toMatch(/<legend[^>]*>Welcher Antrag\?<\/legend>/u);
		expect(getAttribute(html, 'fieldset', 'aria-invalid')).toBe('true');
		expect(html).toContain(`id="${getAttribute(html, 'fieldset', 'aria-describedby')}"`);
		expect(html.match(/<input[^>]*checked=""[^>]*>/gu)).toStrictEqual([
			expect.stringContaining('value="b"'),
		]);
	});
});
