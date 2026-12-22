import type { MailEnvironment } from './mail.ts';

/** What the Worker gets from `wrangler.jsonc` and its secrets. */
export interface WorkerEnvironment extends MailEnvironment {
	/** The static files in `dist`. */
	ASSETS: { fetch: (request: Request) => Promise<Response> };
}

/**
 * Server code of the website. Cloudflare calls it for `/api/*` (`run_worker_first` in
 * `wrangler.jsonc`) and for addresses without a static file, which get the 404 page. The forms add
 * their addresses below `/api/` here.
 */
const worker = {
	async fetch(request: Request, environment: WorkerEnvironment): Promise<Response> {
		if (!new URL(request.url).pathname.startsWith('/api/')) {
			return environment.ASSETS.fetch(request);
		}

		return Response.json(
			{ error: 'not-found' },
			{ headers: { 'cache-control': 'no-store' }, status: 404 },
		);
	},
};

export default worker;
