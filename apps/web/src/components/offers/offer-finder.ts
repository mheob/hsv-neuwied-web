/* The behaviour of `offer-finder.astro`: a click on an age or a birth year shows the cards that fit. Where
   the browser can, cards that stay glide to their new place and the others fade. */

const runningTransitions = new WeakMap<HTMLElement, object>();

/** Only the cards move: the rest of the page stays live, so a second click is not lost. */
const findingClass = 'is-finding';

function setNames(cards: readonly HTMLElement[], prefix: string | undefined): void {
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

	const cards = [...finder.querySelectorAll<HTMLElement>('li[data-ages]')];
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
	transition.ready.catch(() => {});
	transition.finished.then(tidyUp, tidyUp);
}

function readYear(value: string | undefined, fallback: number): number {
	return value === undefined ? fallback : Number(value);
}

function isBetween(
	year: number,
	oldest: string | undefined,
	youngest: string | undefined,
): boolean {
	return (
		year >= readYear(oldest, Number.NEGATIVE_INFINITY) &&
		year <= readYear(youngest, Number.POSITIVE_INFINITY)
	);
}

/** Whether the year is one of the two that make up the age class of a youth team. */
function isTeamOf({ dataset }: HTMLElement, year: number): boolean {
	return (
		dataset.teamYoungest !== undefined && isBetween(year, dataset.oldest, dataset.teamYoungest)
	);
}

interface Result {
	/** The cards that fit, in the order in which they are shown. */
	cards: HTMLElement[];
	text: string;
}

function findByAge(cards: readonly HTMLElement[], chip: HTMLElement): Result {
	const { age = '', result = '' } = chip.dataset;

	return {
		cards: cards.filter(({ dataset }) => dataset.ages?.split(' ').includes(age)),
		text: result,
	};
}

/** The youth team comes first. It is also named in the answer, which is what parents look for. */
function findByYear(cards: readonly HTMLElement[], year: number, texts: DOMStringMap): Result {
	const matching = cards.filter(({ dataset }) => isBetween(year, dataset.oldest, dataset.youngest));
	const teams = matching.filter((card) => isTeamOf(card, year));
	const count = (texts.result ?? '')
		.replace('{year}', String(year))
		.replace('{count}', String(matching.length));
	const names = teams.map(({ dataset }) => dataset.title ?? '').join(', ');
	const answer = (texts.teams ?? '').replace('{year}', String(year)).replace('{teams}', names);

	// The youngest team is open to every younger child, but an offer made for that age fits better.
	const others = matching.filter((card) => !teams.includes(card));
	const cardsInOrder = [
		...teams,
		...others.filter(({ dataset }) => dataset.teamYoungest === undefined),
		...others.filter(({ dataset }) => dataset.teamYoungest !== undefined),
	];

	if (matching.length === 0) {
		return { cards: cardsInOrder, text: texts.noMatch ?? count };
	}

	return { cards: cardsInOrder, text: teams.length === 0 ? count : answer };
}

/**
 * Brings an offer finder to life.
 *
 * @param finder - The outer element of `offer-finder.astro`.
 * @param index - Its position on the page, so the names of the cards of two finders differ.
 */
export function setUpOfferFinder(finder: HTMLElement, index: number): void {
	const chips = [...finder.querySelectorAll<HTMLButtonElement>('button[data-age]')];
	const cards = [...finder.querySelectorAll<HTMLElement>('li[data-ages]')];
	const list = finder.querySelector('ul');
	const output = finder.querySelector('output');
	const field = finder.querySelector('input');
	const error = finder.querySelector('[data-year-error]');
	let chosen = chips.find((chip) => chip.getAttribute('aria-pressed') === 'true') ?? chips[0];
	let shownYear: number | undefined;

	const show = ({ cards: fitting, text }: Result): void => {
		// The same text again would be read aloud again.
		if (output !== null && output.textContent !== text) {
			output.textContent = text;
		}
		output?.classList.toggle('sr-only', shownYear === undefined);
		changeCards(finder, index, () => {
			for (const card of cards) {
				card.hidden = !fitting.includes(card);
			}
			list?.append(...fitting, ...cards.filter((card) => !fitting.includes(card)));
		});
	};

	const setError = (text: string): void => {
		if (error !== null) {
			error.textContent = text;
		}
		field?.setAttribute('aria-invalid', String(text !== ''));
	};

	const showAge = (chip: HTMLButtonElement): void => {
		chosen = chip;
		shownYear = undefined;
		for (const other of chips) {
			other.setAttribute('aria-pressed', String(other === chip));
		}
		show(findByAge(cards, chip));
	};

	const readField = (isDone: boolean): void => {
		if (field === null) {
			return;
		}

		const text = field.value.trim();
		const year = Number(text);
		const isYear = /^\d{4}$/u.test(text) && isBetween(year, field.dataset.min, field.dataset.max);

		// While somebody is still typing, only four digits can be wrong.
		if (isDone || text.length === field.maxLength || text === '') {
			setError(isYear || text === '' ? '' : (field.dataset.error ?? ''));
		}
		if (isYear && year !== shownYear) {
			shownYear = year;
			for (const chip of chips) {
				chip.setAttribute('aria-pressed', 'false');
			}
			show(findByYear(cards, year, field.dataset));
		}
		// An empty field leads back to the last age.
		if (text === '' && shownYear !== undefined && chosen !== undefined) {
			showAge(chosen);
		}
	};

	for (const chip of chips) {
		chip.addEventListener('click', () => {
			if (field !== null) {
				field.value = '';
				setError('');
			}
			showAge(chip);
		});
	}
	field?.addEventListener('input', () => {
		readField(false);
	});
	// Fires when the field is left and on Enter.
	field?.addEventListener('change', () => {
		readField(true);
	});
	// Browsers keep what was typed when a page is reloaded.
	readField(false);
}
