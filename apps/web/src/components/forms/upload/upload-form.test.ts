// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { UploadForm } from './upload-form.tsx';

const prepareFile = vi.hoisted(() => vi.fn<(file: File) => Promise<Blob | undefined>>());
const fetchMock = vi.fn<typeof fetch>();

vi.mock(import('./prepare-file.ts'), () => ({ prepareFile }));

const page = new File(['Seite'], 'seite.jpg');
const portrait = new File(['Bild'], 'bild.jpg');
const jpeg = new Blob(['jpeg'], { type: 'image/jpeg' });

let container: HTMLDivElement;
let root: Root;

async function step(run: () => void): Promise<void> {
	await act(async () => {
		run();
		await new Promise((resolve) => {
			setTimeout(resolve, 0);
		});
	});
}

async function enterName(): Promise<void> {
	await step(() => {
		for (const name of ['firstName', 'lastName']) {
			const field = container.querySelector<HTMLInputElement>(`[name="${name}"]`);
			if (field !== null) {
				field.value = `${name} `;
			}
		}
	});
}

async function choose(files: File[], position = 0): Promise<void> {
	const input = container.querySelectorAll('input[type="file"]')[position];
	await step(() => {
		if (input !== undefined) {
			Object.defineProperty(input, 'files', { configurable: true, value: files });
			input.dispatchEvent(new Event('change', { bubbles: true }));
		}
	});
}

/** What the browser tells about files that are dragged over an element or dropped there. */
function createDrag(type: string, files: File[]): Event {
	const event = new Event(type, { bubbles: true, cancelable: true });
	Object.defineProperty(event, 'dataTransfer', { value: { files, types: ['Files'] } });
	return event;
}

function getDropBox(): HTMLElement | null | undefined {
	return container.querySelector('input[type="file"]')?.parentElement;
}

async function answerPass(value: 'no' | 'yes'): Promise<void> {
	await step(() => {
		container.querySelector<HTMLInputElement>(`[name="wantsPass"][value="${value}"]`)?.click();
	});
}

async function submit(): Promise<void> {
	await step(() => {
		container
			.querySelector('form')
			?.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true }));
	});
}

function getSent(): FormData | undefined {
	const body = fetchMock.mock.calls[0]?.[1]?.body;
	return body instanceof FormData ? body : undefined;
}

beforeEach(async () => {
	vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
	vi.stubGlobal('fetch', fetchMock);
	fetchMock.mockReset().mockResolvedValue(Response.json({ result: 'stored' }));
	prepareFile.mockReset().mockResolvedValue(jpeg);
	container = document.createElement('div');
	document.body.append(container);
	root = createRoot(container);
	await step(() => {
		root.render(
			createElement(
				UploadForm,
				{
					children: 'Hinweis',
					locale: 'de',
					success: 'Wir melden uns.',
					texts: { button: 'Hochladen', successTitle: 'Angekommen', title: 'Antrag' },
				},
				'Hinweis',
			),
		);
	});
});

afterEach(async () => {
	await step(() => {
		root.unmount();
	});
	container.remove();
	vi.unstubAllGlobals();
});

describe(UploadForm, () => {
	it('sends all pages and confirms it', async () => {
		await enterName();
		await choose([page]);
		await choose([page]);
		await answerPass('no');
		await submit();

		const sent = getSent();

		expect(sent?.getAll('application')).toHaveLength(2);
		expect(sent?.get('firstName')).toBe('firstName');
		expect(sent?.has('photo')).toBe(false);
		expect(document.activeElement?.textContent).toBe('Angekommen');
		expect(container.textContent).toContain('Wir melden uns.');
	});

	it('asks for the photo only for a player pass', async () => {
		await enterName();
		await choose([page]);
		await answerPass('yes');
		await submit();

		expect(container.textContent).toContain('Bitte wähle das Passbild aus.');
		expect(fetchMock).not.toHaveBeenCalled();

		await choose([portrait], 1);
		await submit();

		expect(getSent()?.has('photo')).toBe(true);
	});

	it('names what is missing and goes to the first field', async () => {
		await submit();

		expect(container.querySelectorAll('[aria-invalid="true"]')).toHaveLength(4);
		expect(document.activeElement?.getAttribute('name')).toBe('firstName');
	});

	it('takes a file out again', async () => {
		await choose([page, portrait]);
		await step(() => {
			container.querySelector<HTMLButtonElement>('[aria-label="Entfernen: seite.jpg"]')?.click();
		});

		expect(container.querySelector('ul')?.textContent).not.toContain('seite.jpg');
		expect(container.querySelector('ul')?.textContent).toContain('bild.jpg');
	});

	it('takes files that are dropped onto the field', async () => {
		await step(() => {
			getDropBox()?.dispatchEvent(createDrag('dragover', []));
		});

		expect(getDropBox()?.className).toContain('border-accent');

		await step(() => {
			getDropBox()?.dispatchEvent(createDrag('dragleave', []));
		});

		expect(getDropBox()?.className).not.toContain('border-accent');

		await step(() => {
			getDropBox()?.dispatchEvent(
				createDrag('drop', [new File(['1'], 'seite-1.jpg'), new File(['2'], 'seite-2.jpg')]),
			);
		});

		expect(container.textContent).toContain('seite-1.jpg');
		expect(container.textContent).toContain('seite-2.jpg');
	});

	it('keeps the page open when a file is dropped beside the field', () => {
		const event = createDrag('drop', [new File(['1'], 'seite-1.jpg')]);
		document.body.dispatchEvent(event);

		expect(event.defaultPrevented).toBe(true);
		expect(container.textContent).not.toContain('seite-1.jpg');
	});

	it('refuses a file nobody can open', async () => {
		prepareFile.mockResolvedValue(undefined);
		await enterName();
		await choose([page]);
		await answerPass('no');
		await submit();

		expect(container.textContent).toContain('PDF oder Fotos');
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('keeps the entries when sending fails', async () => {
		fetchMock.mockRejectedValue(new TypeError('offline'));
		await enterName();
		await choose([page]);
		await answerPass('no');
		await submit();

		expect(container.querySelector('[role="alert"]')?.textContent).toContain('nicht geklappt');
		expect(container.querySelector('ul')?.textContent).toContain('seite.jpg');
	});
});
