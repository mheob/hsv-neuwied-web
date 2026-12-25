import type { APIRoute } from 'astro';

// Tokens that only collect content to train AI models. Searching and answering stays allowed, so the
// search crawlers of the same vendors (OAI-SearchBot, Claude-SearchBot, Applebot, …) are not listed.
// Google-Extended also covers grounding in Gemini, Google Search does not depend on it.
const trainingCrawlers = [
	'Applebot-Extended',
	'CCBot',
	'ClaudeBot',
	'Google-Extended',
	'GPTBot',
	'meta-externalagent',
];

// A route instead of a file, so the sitemap follows `site`.
export const GET: APIRoute = ({ site }) =>
	new Response(`User-agent: *
Allow: /

${trainingCrawlers.map((crawler) => `User-agent: ${crawler}`).join('\n')}
Disallow: /

Sitemap: ${new URL('/sitemap-index.xml', site).href}
`);
