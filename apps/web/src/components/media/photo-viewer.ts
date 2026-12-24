/* The behaviour of `photo-viewer.astro`: a click on a photo opens it large, and buttons, arrow keys and
   a swipe lead to the others. The large version is loaded only then. */

interface Photo {
	button: HTMLButtonElement;
	credit: string;
	image: HTMLImageElement;
}

interface Point {
	x: number;
	y: number;
}

/** How far a finger has to move sideways, in CSS pixels. */
const minimumSwipe = 50;

/** Puts the photo into a button. Its name is the hint of the template and the description of the photo. */
function createPhoto(image: HTMLImageElement, template: HTMLButtonElement): Photo {
	const button = document.importNode(template, true);
	image.replaceWith(button);
	button.append(image);

	return {
		button,
		credit: button.closest('figure')?.querySelector('figcaption')?.textContent.trim() ?? '',
		image,
	};
}

/** The description is shown below the photo, so the photo itself does not repeat it. */
function createLargeImage({ image }: Photo, step: number): HTMLImageElement {
	const large = document.createElement('img');
	large.alt = '';
	large.sizes = '100vw';
	large.srcset = image.srcset;
	large.src = image.src;
	// The small version is there at once, until the large one has loaded.
	large.style.backgroundImage = `url("${image.currentSrc || image.src}")`;
	large.style.setProperty('--photo-from', `${step * 2}rem`);
	return large;
}

function getPoint(touch: Touch | undefined): Point | undefined {
	return touch && { x: touch.clientX, y: touch.clientY };
}

/** Calls back with 1 for a swipe to the next photo and -1 for the previous one. */
function onSwipe(area: HTMLElement, move: (step: number) => void): void {
	let start: Point | undefined;

	area.addEventListener(
		'touchstart',
		({ touches }) => {
			// Two fingers zoom, and in a zoomed photo one finger moves the visible part.
			const isZoomed = (globalThis.visualViewport?.scale ?? 1) > 1.01;
			start = touches.length === 1 && !isZoomed ? getPoint(touches[0]) : undefined;
		},
		{ passive: true },
	);
	area.addEventListener('touchend', ({ changedTouches }) => {
		const end = getPoint(changedTouches[0]);

		if (start && end) {
			const x = end.x - start.x;

			if (Math.abs(x) >= minimumSwipe && Math.abs(x) > Math.abs(end.y - start.y)) {
				move(x < 0 ? 1 : -1);
			}
		}
		start = undefined;
	});
}

function setText(element: Element | null, text: string): void {
	if (element) {
		element.textContent = text;
	}
}

/**
 * Connects the photos of a page with the dialog that shows them large.
 *
 * @param root - The element around the photos and the dialog.
 */
export function setUpPhotoViewer(root: HTMLElement): void {
	const dialog = root.querySelector('dialog');
	const stage = dialog?.querySelector<HTMLElement>('[data-stage]');
	const template = root.querySelector('template')?.content.querySelector('button');

	if (!dialog || !stage || !template) {
		return;
	}

	const photos = [...root.querySelectorAll<HTMLImageElement>('figure img')].map((image) =>
		createPhoto(image, template),
	);
	const position = dialog.querySelector<HTMLElement>('[data-position]');
	const previous = dialog.querySelector<HTMLElement>('.previous');
	const next = dialog.querySelector<HTMLElement>('.next');
	let current = 0;

	const show = (index: number, step: number): void => {
		const photo = photos[index];

		if (photo) {
			current = index;
			stage.replaceChildren(createLargeImage(photo, step));
			setText(dialog.querySelector('[data-description]'), photo.image.alt);
			setText(dialog.querySelector('[data-credit]'), photo.credit);
			setText(
				position,
				(position?.dataset.position ?? '')
					.replace('{number}', String(index + 1))
					.replace('{count}', String(photos.length)),
			);
		}
	};
	const move = (step: number): void => {
		if (photos.length > 1) {
			show((current + step + photos.length) % photos.length, step);
		}
	};

	for (const element of [position, previous, next]) {
		element?.toggleAttribute('hidden', photos.length < 2);
	}
	for (const [index, { button }] of photos.entries()) {
		button.addEventListener('click', () => {
			show(index, 0);
			dialog.showModal();
			// Safari does not focus a button on a click, so the browser alone would not find back.
			dialog.addEventListener(
				'close',
				() => {
					button.focus();
				},
				{ once: true },
			);
		});
	}

	previous?.addEventListener('click', () => {
		move(-1);
	});
	next?.addEventListener('click', () => {
		move(1);
	});
	dialog.querySelector('.close')?.addEventListener('click', () => {
		dialog.close();
	});
	dialog.addEventListener('keydown', ({ altKey, ctrlKey, key, metaKey }) => {
		// With a modifier the arrow keys belong to the browser, e.g. back to the last page.
		if (altKey || ctrlKey || metaKey) {
			return;
		}
		if (key === 'ArrowLeft') {
			move(-1);
		} else if (key === 'ArrowRight') {
			move(1);
		}
	});
	onSwipe(stage, move);
}
