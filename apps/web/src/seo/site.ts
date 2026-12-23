/**
 * The address the website has for search engines. It is the domain the site moves to at the launch,
 * also while it still runs on `workers.dev`. The build variable `SITE_URL` overrides it.
 */
export const siteUrl = process.env.SITE_URL ?? 'https://hsv-neuwied.de';
