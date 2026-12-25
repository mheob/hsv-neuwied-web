import type { APIRoute } from 'astro';

import { getCoachRecipients } from '#/coach-recipients.ts';
import { getRecipients } from '#/contact.ts';
import { client } from '#/sanity/client.ts';
import { applicationCoachesQuery, contactGroupsQuery, contactPageQuery } from '#/sanity/queries.ts';

// The recipients of the contact forms and of the applications for a coach. The Worker reads this file
// when it gets a message.
export const GET: APIRoute = async () => {
	const [page, groups, coaches] = await Promise.all([
		client.fetch(contactPageQuery),
		client.fetch(contactGroupsQuery),
		client.fetch(applicationCoachesQuery),
	]);

	return Response.json({ ...getRecipients(page, groups), ...getCoachRecipients(coaches) });
};
