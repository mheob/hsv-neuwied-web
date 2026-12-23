import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import { ContactForm, type ContactFormProps } from './contact-form.tsx';

function render(props: Partial<ContactFormProps>): string {
	return renderToStaticMarkup(
		createElement(
			ContactForm,
			{
				children: 'Hinweis zum Datenschutz',
				locale: 'de',
				texts: { button: 'Nachricht senden', success: 'Danke!', title: 'Schreib uns' },
				...props,
			},
			'Hinweis zum Datenschutz',
		),
	);
}

describe(ContactForm, () => {
	it('lets the visitor choose a topic on the contact page', () => {
		const html = render({
			topics: [{ asksBirthYear: true, id: 'topic-a', label: 'Probetraining' }],
		});

		expect(html).toMatch(
			/<select[^>]*name="recipient"[^>]*>.*<option value="topic-a">Probetraining</u,
		);
		expect(html).not.toContain('name="birthYear"');
	});

	it('sends the message of a profile to its group and asks for the birth year', () => {
		const html = render({ group: { asksBirthYear: true, id: 'group-e' } });

		expect(html).toContain('<input type="hidden" name="recipient" value="group-e"/>');
		expect(html).toMatch(/<input[^>]*required=""[^>]*name="birthYear"/u);
		expect(html).not.toContain('<select');
	});

	it('works without JavaScript', () => {
		const html = render({ group: { asksBirthYear: false, id: 'group-e' } });

		expect(html).toMatch(/<form[^>]*action="\/api\/contact"[^>]*method="post"/u);
		expect(html).toContain('id="gesendet"');
		expect(html).toContain('id="nicht-gesendet"');
		expect(html).toContain('Hinweis zum Datenschutz');
	});
});
