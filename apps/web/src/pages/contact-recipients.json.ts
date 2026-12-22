import type { APIRoute } from 'astro';

import { getRecipients } from '../contact.ts';
import { client } from '../sanity/client.ts';
import { contactGroupsQuery, contactPageQuery } from '../sanity/queries.ts';

// The recipients of the contact forms. The Worker reads this file when it gets a message.
export const GET: APIRoute = async () => {
	const [page, groups] = await Promise.all([
		client.fetch(contactPageQuery),
		client.fetch(contactGroupsQuery),
	]);

	return Response.json(getRecipients(page, groups));
};
