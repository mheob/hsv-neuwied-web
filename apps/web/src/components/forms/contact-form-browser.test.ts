// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { ContactForm, type ContactFormProps } from './contact-form.tsx';

let container: HTMLDivElement;
let root: Root;

async function render(props: Partial<ContactFormProps> = {}): Promise<HTMLFormElement> {
	await step(() => {
		root.render(
			createElement(
				ContactForm,
				{
					children: 'Hinweis',
					locale: 'de',
					texts: { button: 'Nachricht senden', success: 'Danke!', title: 'Schreib uns' },
					...props,
				},
				'Hinweis',
			),
		);
	});
	return get('form', HTMLFormElement);
}

function get<T extends Element>(selector: string, type: new () => T): T {
	const element = container.querySelector(selector);
	if (!(element instanceof type)) {
		throw new TypeError(`No ${type.name} matches ${selector}`);
	}
	return element;
}

// Runs a step and lets React and the pending promises of the form finish.
async function step(run: () => void): Promise<void> {
	await act(async () => {
		run();
		await Promise.resolve();
	});
}

async function submit(form: HTMLFormElement): Promise<void> {
	await step(() => {
		form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
	});
}

beforeEach(() => {
	vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
	container = document.createElement('div');
	document.body.append(container);
	root = createRoot(container);
});

afterEach(async () => {
	await step(() => {
		root.unmount();
	});
	container.remove();
	vi.unstubAllGlobals();
});

describe('the contact form in the browser', () => {
	it('shows its own message at an invalid field and focuses the first one', async () => {
		await render({ group: { asksBirthYear: false, id: 'group-e' } });
		const name = get('[name="name"]', HTMLInputElement);

		await step(() => {
			name.checkValidity();
		});

		expect(name.getAttribute('aria-invalid')).toBe('true');
		expect(document.activeElement).toBe(name);

		await step(() => {
			Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(name, 'Anna');
			name.dispatchEvent(new Event('input', { bubbles: true }));
		});

		expect(name.getAttribute('aria-invalid')).not.toBe('true');
	});

	it('asks for the birth year once a topic needs it', async () => {
		await render({ topics: [{ asksBirthYear: true, id: 'topic-a', label: 'Probetraining' }] });
		const topic = get('select', HTMLSelectElement);

		await step(() => {
			topic.value = 'topic-a';
			topic.dispatchEvent(new Event('change', { bubbles: true }));
		});

		expect(container.querySelector('[name="birthYear"]')).not.toBeNull();
	});

	it('confirms a sent message and focuses the confirmation', async () => {
		vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
		const form = await render({ group: { asksBirthYear: false, id: 'group-e' } });

		await submit(form);

		expect(container.querySelector('form')).toBeNull();
		expect(document.activeElement?.textContent).toBe('Danke!');
	});

	it('sends only once and says when sending failed', async () => {
		const { promise, resolve } = Promise.withResolvers<{ ok: boolean }>();
		const fetchMock = vi.fn().mockReturnValue(promise);
		vi.stubGlobal('fetch', fetchMock);
		const form = await render({ group: { asksBirthYear: false, id: 'group-e' } });

		await submit(form);
		await submit(form);

		expect(fetchMock).toHaveBeenCalledOnce();

		await step(() => {
			resolve({ ok: false });
		});

		expect(container.querySelector('[role="alert"]')).not.toBeNull();
	});
});
