import { describe, expect, it, vi } from 'vite-plus/test';

import { GET } from '#/pages/contact-recipients.json.ts';

import { coaches } from './coach-recipients.samples.ts';
import { contactPage } from './contact.samples.ts';

const fetchContent = vi.hoisted(() => vi.fn<() => Promise<unknown>>());

// oxlint-disable-next-line vitest/prefer-import-in-mock -- the type would ask for the whole client
vi.mock('#/sanity/client.ts', () => ({ client: { fetch: fetchContent } }));

describe('file with the recipients of the forms', () => {
	it('lists the topics, the groups and the coaches from Sanity', async () => {
		const group = { email: 'e-jugend@hsv-neuwied.de', id: 'e', slug: 'e-jugend', title: null };
		fetchContent
			.mockResolvedValueOnce(contactPage)
			.mockResolvedValueOnce([group])
			.mockResolvedValueOnce(coaches);

		// oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the route reads no context
		const response = await GET({} as Parameters<typeof GET>[0]);

		await expect(response.json()).resolves.toStrictEqual({
			'coach-e': {
				email: 'ejugend@hsv-neuwied.de',
				label: 'E-Jugend',
				path: '/mitglied-werden/antrag',
			},
			'coach-tanz': {
				email: 'tanz@hsv-neuwied.de',
				label: 'Danceaerobic',
				path: '/mitglied-werden/antrag',
			},
			'group-e': {
				email: 'e-jugend@hsv-neuwied.de',
				label: 'e-jugend',
				path: '/angebote/e-jugend',
			},
			'topic-a': { email: 'info@hsv-neuwied.de', label: 'Allgemeine Frage', path: '/kontakt' },
		});
	});
});
