// @vitest-environment jsdom
// oxlint-disable typescript/no-unsafe-type-assertion -- the mocks only have the parts that are read
import { ThemeProvider } from '@sanity/ui';
import { buildTheme } from '@sanity/ui/theme';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vite-plus/test';

import { RessortHoldersInput } from './ressort-holders-input.tsx';

const mocks = vi.hoisted(() => {
	// oxlint-disable-next-line unicorn/consistent-function-scoping -- `vi.hoisted` has no outer scope
	const noop = (_result: unknown): void => undefined;
	const unsubscribe = vi.fn();
	let publish = noop;
	const listenQuery = vi.fn((_query: string, _params: unknown, _options: unknown) => ({
		subscribe: (next: (result: unknown) => void) => {
			publish = next;
			return { unsubscribe };
		},
	}));
	const store = { listenQuery };
	return { listenQuery, publish: (result: unknown) => publish(result), store, unsubscribe };
});

vi.mock(import('sanity'), () => ({
	useDocumentStore: () => mocks.store as never,
	useFormValue: () => 'drafts.chair',
}));
vi.mock(import('sanity/router'), () => ({
	IntentLink: (({ children, params }: { children: string; params: { id: string } }) =>
		createElement('a', { href: `/${params.id}` }, children)) as never,
}));

describe('the holders in the form of a ressort', () => {
	it('follows the persons who have the ressort', async () => {
		vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
		const container = document.createElement('div');
		const root = createRoot(container);
		const input = createElement(RessortHoldersInput);

		await act(async () => {
			root.render(createElement(ThemeProvider, { theme: buildTheme() }, input));
		});

		expect(container.textContent).toContain('Lädt');
		expect(mocks.listenQuery.mock.calls[0]?.[1]).toStrictEqual({ ressort: 'chair' });

		await act(async () => {
			mocks.publish([{ _id: 'a', holds: true, name: 'Anton' }]);
		});

		expect(container.innerHTML).toContain('<a href="/a">Anton</a>');

		await act(async () => root.unmount());

		expect(mocks.unsubscribe).toHaveBeenCalledOnce();
	});
});
