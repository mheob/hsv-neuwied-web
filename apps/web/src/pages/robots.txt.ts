import type { APIRoute } from 'astro';

// Every crawler may read the site. A route instead of a file, so the sitemap follows `site`.
export const GET: APIRoute = ({ site }) =>
	new Response(`User-agent: *
Allow: /

Sitemap: ${new URL('/sitemap-index.xml', site).href}
`);
