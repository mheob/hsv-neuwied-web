import { type ContactEnvironment, handleContact } from './contact.ts';

/** What the Worker gets from `wrangler.jsonc` and its secrets. */
export type WorkerEnvironment = ContactEnvironment;

/**
 * Server code of the website. Cloudflare calls it for `/api/*` (`run_worker_first` in
 * `wrangler.jsonc`) and for addresses without a static file, which get the 404 page. The forms add
 * their addresses below `/api/` here.
 */
const worker = {
	async fetch(request: Request, environment: WorkerEnvironment): Promise<Response> {
		const { pathname } = new URL(request.url);
		if (!pathname.startsWith('/api/')) {
			return environment.ASSETS.fetch(request);
		}
		if (pathname === '/api/contact') {
			return handleContact(request, environment);
		}

		return Response.json(
			{ error: 'not-found' },
			{ headers: { 'cache-control': 'no-store' }, status: 404 },
		);
	},
};

export default worker;
