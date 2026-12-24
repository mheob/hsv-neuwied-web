// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { setUpPhotoViewer } from './photo-viewer.ts';

/** The parts of `photo-viewer.astro` its script touches. Astro components do not render in jsdom. */
const viewer = `
	<template><button type="button"><span>Foto vergrößern: </span></button></template>
	<dialog>
		<div data-stage></div>
		<p data-description></p>
		<p data-credit></p>
		<p data-position="{number} von {count}"></p>
		<button class="close"></button>
		<button class="previous"></button>
		<button class="next"></button>
	</dialog>`;

const figures = ['Eins', 'Zwei', 'Drei'].map(
	(alt) =>
		`<figure><img alt="${alt}" src="/${alt}.jpg" srcset="/${alt}-2000.jpg 2000w"><figcaption>© ${alt}</figcaption></figure>`,
);

function find(selector: string): HTMLElement {
	const element = document.querySelector<HTMLElement>(selector);

	if (element === null) {
		throw new Error(`${selector} is missing`);
	}
	return element;
}

function open(photos: readonly string[], index = 0): void {
	document.body.innerHTML = `<div data-photo-viewer>${photos.join('')}${viewer}</div>`;
	setUpPhotoViewer(find('[data-photo-viewer]'));
	document.querySelectorAll<HTMLElement>('figure button')[index]?.click();
}

function getShown(): (string | null)[] {
	return ['[data-description]', '[data-credit]', '[data-position]'].map(
		(selector) => find(selector).textContent,
	);
}

function press(key: string, options: KeyboardEventInit = {}): void {
	find('.close').dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key, ...options }));
}

function touch(type: string, points: readonly [number, number][]): void {
	const touches = points.map(([clientX, clientY]) => ({ clientX, clientY }));
	find('[data-stage]').dispatchEvent(
		Object.assign(new Event(type), { changedTouches: touches, touches }),
	);
}

describe('photo viewer', () => {
	beforeEach(() => {
		// jsdom does not know modal dialogs.
		HTMLDialogElement.prototype.showModal = vi.fn<() => void>(function show(
			this: HTMLDialogElement,
		) {
			this.open = true;
		});
		HTMLDialogElement.prototype.close = vi.fn<() => void>(function close(this: HTMLDialogElement) {
			this.open = false;
			this.dispatchEvent(new Event('close'));
		});
	});

	afterEach(() => {
		document.body.innerHTML = '';
	});

	it('opens the photo with description, credit and position', () => {
		open(figures, 1);

		expect(document.querySelector('dialog')?.open).toBe(true);
		expect(getShown()).toStrictEqual(['Zwei', '© Zwei', '2 von 3']);
		expect(find('[data-stage] img').getAttribute('srcset')).toBe('/Zwei-2000.jpg 2000w');
	});

	it('names the button after the photo and loads nothing large before the click', () => {
		open(figures, -1);

		expect(find('figure button').textContent.trim()).toBe('Foto vergrößern:');
		expect(find('figure button img').getAttribute('alt')).toBe('Eins');
		expect(document.querySelector('[data-stage] img')).toBeNull();
	});

	it('leads to the other photos with buttons and arrow keys, around the end', () => {
		open(figures);

		find('.next').click();

		expect(getShown()[0]).toBe('Zwei');

		press('ArrowRight');
		press('ArrowRight');

		expect(getShown()[0]).toBe('Eins');

		press('ArrowLeft');

		expect(getShown()[0]).toBe('Drei');

		find('.previous').click();

		expect(getShown()[0]).toBe('Zwei');

		press('ArrowLeft', { altKey: true });

		expect(getShown()[0]).toBe('Zwei');
	});

	it('leads to the other photos with a swipe, but not with two fingers or downwards', () => {
		open(figures);

		touch('touchstart', [[200, 100]]);
		touch('touchend', [[100, 110]]);

		expect(getShown()[0]).toBe('Zwei');

		touch('touchstart', [[100, 100]]);
		touch('touchend', [[200, 110]]);

		expect(getShown()[0]).toBe('Eins');

		touch('touchstart', [[200, 100]]);
		touch('touchend', [[140, 300]]);
		touch('touchstart', [
			[200, 100],
			[250, 100],
		]);
		touch('touchend', [[100, 100]]);

		expect(getShown()[0]).toBe('Eins');
	});

	it('gives the focus back to the photo', () => {
		open(figures, 2);
		find('.close').click();

		expect(document.activeElement).toBe(document.querySelectorAll('figure button')[2]);
	});

	it('shows a single photo without position and arrows', () => {
		open(figures.slice(0, 1));

		expect(document.querySelectorAll('dialog [hidden]')).toHaveLength(3);

		press('ArrowRight');

		expect(getShown()[0]).toBe('Eins');
	});
});
