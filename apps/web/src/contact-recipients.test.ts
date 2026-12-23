import { describe, expect, it, vi } from 'vite-plus/test';

import { GET } from '#/pages/contact-recipients.json.ts';

import { contactPage } from './contact.samples.ts';

const fetchContent = vi.hoisted(() => vi.fn<() => Promise<unknown>>());

// oxlint-disable-next-line vitest/prefer-import-in-mock -- the type would ask for the whole client
vi.mock('#/sanity/client.ts', () => ({ client: { fetch: fetchContent } }));

describe('file with the recipients of the contact forms', () => {
	it('lists the topics and groups from Sanity', async () => {
		const group = { email: 'e-jugend@hsv-neuwied.de', id: 'e', slug: 'e-jugend', title: null };
		fetchContent.mockResolvedValueOnce(contactPage).mockResolvedValueOnce([group]);

		// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the route reads no context
		const response = await GET({} as Parameters<typeof GET>[0]);

		await expect(response.json()).resolves.toStrictEqual({
			'group-e': {
				email: 'e-jugend@hsv-neuwied.de',
				label: 'e-jugend',
				path: '/angebote/e-jugend',
			},
			'topic-a': { email: 'info@hsv-neuwied.de', label: 'Allgemeine Frage', path: '/kontakt' },
		});
	});
});
