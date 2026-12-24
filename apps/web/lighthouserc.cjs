/**
 * Lighthouse CI: `.github/workflows/lighthouse.yml` runs it against the Cloudflare preview of a pull
 * request, because only a deployment has the CDN and the real headers.
 *
 * CommonJS on purpose: `apps/web` is an ES module package and Lighthouse CI loads its config file
 * with `require()`.
 */

'use strict';

const process = require('node:process');

/** Lighthouse CI reports the median run. The workflow adds one run before these to warm the caches. */
const RUNS_PER_URL = 5;

/** The metric budgets, in milliseconds; the layout shift has no unit. */
const LARGEST_CONTENTFUL_PAINT_MS = 2500;
const TOTAL_BLOCKING_TIME_MS = 300;
const CUMULATIVE_LAYOUT_SHIFT = 0.1;

const MIN_PERFORMANCE_SCORE = 0.9;

const baseUrl = process.env.LHCI_BASE_URL ?? 'http://localhost:4321';

/**
 * Home page, card overview, one profile, the page with the fee calculator and the contact form. The
 * matrix in the workflow lists the same routes. The profile comes from Sanity: when its address
 * changes, change it in both places.
 */
const ROUTES = ['/', '/angebote', '/angebote/g-jugend', '/mitglied-werden', '/kontakt'];

/** Each job of the workflow measures one route. Without it, as in a local run, all are measured. */
const onlyRoute = process.env.LHCI_ROUTE;

if (onlyRoute !== undefined && !ROUTES.includes(onlyRoute)) {
	throw new Error(`LHCI_ROUTE "${onlyRoute}" is not one of ${ROUTES.join(', ')}.`);
}

module.exports = {
	ci: {
		assert: {
			assertions: {
				'categories:accessibility': ['error', { minScore: 1 }],
				'categories:best-practices': ['error', { minScore: 1 }],
				'categories:seo': ['error', { minScore: 1 }],

				// GitHub's machines share their CPU, so the performance varies between two identical runs. It
				// warns and never fails.
				'categories:performance': ['warn', { minScore: MIN_PERFORMANCE_SCORE }],
				'cumulative-layout-shift': ['warn', { maxNumericValue: CUMULATIVE_LAYOUT_SHIFT }],
				'largest-contentful-paint': ['warn', { maxNumericValue: LARGEST_CONTENTFUL_PAINT_MS }],
				'total-blocking-time': ['warn', { maxNumericValue: TOTAL_BLOCKING_TIME_MS }],
			},
		},
		collect: {
			numberOfRuns: RUNS_PER_URL,
			// No `preset`: Lighthouse then emulates a mid-range phone on a slow connection.
			settings: {
				// Cloudflare serves every preview with `X-Robots-Tag: noindex`. An assertion set to `off`
				// would leave the failed audit inside the SEO score, so it does not run at all.
				skipAudits: ['is-crawlable'],
			},
			url: (onlyRoute === undefined ? ROUTES : [onlyRoute]).map((route) =>
				new URL(route, baseUrl).toString(),
			),
		},
		upload: {
			// Not `temporary-public-storage`: it publishes every report.
			outputDir: './lighthouse-report',
			target: 'filesystem',
		},
	},
};
