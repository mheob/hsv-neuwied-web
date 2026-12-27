import { ThemeProvider } from '@sanity/ui';
import { buildTheme } from '@sanity/ui/theme';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vite-plus/test';

import type { RessortHolder } from '../lib/ressort-holders.ts';
import { RessortHolderList } from './ressort-holder-list.tsx';

function render(holders: RessortHolder[]): string {
	const props = {
		holders,
		renderPerson: ({ id }: RessortHolder, name: string) =>
			createElement('a', { href: `/${id}` }, name),
	};

	return renderToStaticMarkup(
		createElement(ThemeProvider, { theme: buildTheme() }, createElement(RessortHolderList, props)),
	);
}

describe('list of the holders of a ressort', () => {
	it('links every person', () => {
		expect(render([{ id: 'a', name: 'Anton', state: 'published' }])).toContain(
			'<a href="/a">Anton</a>',
		);
	});

	it('says what is not on the website yet', () => {
		const markup = render([
			{ id: 'a', name: 'Anton', state: 'added' },
			{ id: 'b', name: 'Berta', state: 'removed' },
		]);

		expect(markup).toContain('Noch nicht veröffentlicht');
		expect(markup).toContain('Wird beim Veröffentlichen entfernt');
	});

	it('says that nobody holds the ressort', () => {
		expect(render([])).toContain('Nicht besetzt');
	});
});
