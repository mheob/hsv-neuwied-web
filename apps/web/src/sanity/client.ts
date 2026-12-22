import { apiVersion, dataset, projectId } from '@hsv-web/shared';
import { createClient } from '@sanity/client';

/**
 * Reads the published content while the site is built. It skips the CDN of Sanity: a build that starts
 * right after a change must not get the old content.
 */
export const client = createClient({
	apiVersion,
	dataset,
	perspective: 'published',
	projectId,
	useCdn: false,
});
