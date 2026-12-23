/* The behaviour of `offer-finder.astro`: a click on an age shows the cards that fit. Where the browser
   can, cards that stay glide to their new place and the others fade. */

const runningTransitions = new WeakMap<HTMLElement, object>();

/** Only the cards move: the rest of the page stays live, so a second click is not lost. */
const findingClass = 'is-finding';

function setNames(cards: NodeListOf<HTMLElement>, prefix: string | undefined): void {
	for (const [position, card] of cards.entries()) {
		card.style.viewTransitionName = prefix === undefined ? '' : `${prefix}-${position}`;
		card.style.viewTransitionClass = prefix === undefined ? '' : 'offer-card';
	}
	document.documentElement.classList.toggle(findingClass, prefix !== undefined);
}

function canTransition(): boolean {
	return (
		'startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches
	);
}

function changeCards(finder: HTMLElement, index: number, update: () => void): void {
	if (!canTransition()) {
		update();
		return;
	}

	const cards = finder.querySelectorAll<HTMLElement>('li[data-ages]');
	setNames(cards, `offer-card-${index}`);

	// A transition that is still running is skipped by the browser, so clicks do not queue up.
	const transition = document.startViewTransition(update);
	runningTransitions.set(finder, transition);

	const tidyUp = (): void => {
		if (runningTransitions.get(finder) === transition) {
			setNames(cards, undefined);
		}
	};
	// `ready` rejects for a skipped transition; the cards have changed anyway.
	transition.ready.catch(() => undefined);
	transition.finished.then(tidyUp, tidyUp);
}

/**
 * Brings an offer finder to life.
 *
 * @param finder - The outer element of `offer-finder.astro`.
 * @param index - Its position on the page, so the names of the cards of two finders differ.
 */
export function setUpOfferFinder(finder: HTMLElement, index: number): void {
	const chips = finder.querySelectorAll<HTMLButtonElement>('button[data-age]');
	const cards = finder.querySelectorAll<HTMLElement>('li[data-ages]');
	const output = finder.querySelector('output');

	for (const chip of chips) {
		chip.addEventListener('click', () => {
			const { age = '', result = '' } = chip.dataset;

			for (const other of chips) {
				other.setAttribute('aria-pressed', String(other === chip));
			}
			// The same text again would be read aloud again.
			if (output !== null && output.textContent !== result) {
				output.textContent = result;
			}
			changeCards(finder, index, () => {
				for (const card of cards) {
					card.hidden = !card.dataset.ages?.split(' ').includes(age);
				}
			});
		});
	}
}
