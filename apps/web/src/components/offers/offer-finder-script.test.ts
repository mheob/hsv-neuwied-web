import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { setUpOfferFinder } from './offer-finder.ts';

interface FakeCard {
	dataset: { ages: string };
	hidden: boolean;
	style: { viewTransitionClass: string; viewTransitionName: string };
}

interface FakeChip extends EventTarget {
	dataset: { age: string; result: string };
	getAttribute: () => null;
	setAttribute: (name: string, value: string) => void;
}

/** The few parts of the finder its script touches. */
interface FakeFinder {
	cards: FakeCard[];
	choose: (index: number) => void;
	chips: FakeChip[];
	output: { textContent: string };
	root: HTMLElement;
}

interface FakeTransition {
	finish: () => Promise<void>;
	update: () => void;
}

interface FakePage {
	toggle: (name: string, force: boolean) => void;
	transitions: FakeTransition[];
}

function createFinder(): FakeFinder {
	const chips = ['a', 'b'].map((age) =>
		Object.assign(new EventTarget(), {
			dataset: { age, result: `Ergebnis ${age}` },
			getAttribute: () => null,
			setAttribute: vi.fn<(name: string, value: string) => void>(),
		}),
	);
	const cards = ['a', 'a b'].map((ages) => ({
		dataset: { ages },
		hidden: false,
		style: { viewTransitionClass: '', viewTransitionName: '' },
	}));
	const output = { classList: { toggle: () => false }, textContent: '' };
	const root: HTMLElement = Object.assign(Object.create(null), {
		querySelector: (selector: string) => (selector === 'output' ? output : null),
		querySelectorAll: (selector: string) => (selector.startsWith('button') ? chips : cards),
	});
	const choose = (index: number): void => {
		chips[index]?.dispatchEvent(new Event('click'));
	};

	return { cards, chips, choose, output, root };
}

function stubPage({ isReduced = false, canTransition = true } = {}): FakePage {
	const toggle = vi.fn<(name: string, force: boolean) => void>();
	const transitions: FakeTransition[] = [];
	const startViewTransition = (update: () => void): object => {
		const { promise, resolve } = Promise.withResolvers<null>();
		const finish = async (): Promise<void> => {
			resolve(null);
			await promise;
		};
		transitions.push({ finish, update });

		return { finished: promise, ready: promise };
	};

	vi.stubGlobal('document', {
		documentElement: { classList: { toggle } },
		...(canTransition && { startViewTransition }),
	});
	vi.stubGlobal('matchMedia', () => ({ matches: isReduced }));

	return { toggle, transitions };
}

describe(setUpOfferFinder, () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('marks the age and tells the number at once, and changes the cards in a transition', () => {
		const { toggle, transitions } = stubPage();
		const { cards, choose, chips, output, root } = createFinder();
		setUpOfferFinder(root, 0);

		choose(1);

		expect(chips[1]?.setAttribute).toHaveBeenCalledWith('aria-pressed', 'true');
		expect(output.textContent).toBe('Ergebnis b');
		expect(cards.map(({ hidden }) => hidden)).toStrictEqual([false, false]);
		expect(cards[0]?.style.viewTransitionName).toBe('offer-card-0-0');
		expect(toggle).toHaveBeenCalledWith('is-finding', true);

		transitions[0]?.update();

		expect(cards.map(({ hidden }) => hidden)).toStrictEqual([true, false]);
	});

	it('removes the names after the last of several quick changes', async () => {
		const { toggle, transitions } = stubPage();
		const { cards, choose, root } = createFinder();
		setUpOfferFinder(root, 0);

		choose(1);
		choose(0);
		await transitions[0]?.finish();

		expect(cards[0]?.style.viewTransitionName).toBe('offer-card-0-0');

		await transitions[1]?.finish();

		expect(cards[0]?.style.viewTransitionName).toBe('');
		expect(toggle).toHaveBeenLastCalledWith('is-finding', false);
	});

	it.each([
		['with reduced motion', { isReduced: true }],
		['without view transitions', { canTransition: false }],
	])('changes the cards at once %s', (_, options) => {
		const { transitions } = stubPage(options);
		const { cards, choose, root } = createFinder();
		setUpOfferFinder(root, 0);

		choose(1);

		expect(cards.map(({ hidden }) => hidden)).toStrictEqual([true, false]);
		expect(transitions).toHaveLength(0);
	});
});
