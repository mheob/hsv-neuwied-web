import { deleteExpiredApplications } from './application-store.ts';
import { type ApplicationEnvironment, handleApplication } from './application.ts';
import { type CoachMailEnvironment, handleCoachMail } from './coach-mail.ts';
import { type ContactEnvironment, handleContact } from './contact.ts';

/** What the Worker gets from `wrangler.jsonc` and its secrets. */
export type WorkerEnvironment = ApplicationEnvironment & CoachMailEnvironment & ContactEnvironment;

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
		if (pathname === '/api/application/coach') {
			return handleCoachMail(request, environment);
		}
		if (pathname === '/api/application') {
			return handleApplication(request, environment);
		}

		return Response.json(
			{ error: 'not-found' },
			{ headers: { 'cache-control': 'no-store' }, status: 404 },
		);
	},

	/**
	 * Runs once a day (`triggers` in `wrangler.jsonc`) and only in production, never for a preview.
	 *
	 * @param _controller - What started the run
	 * @param environment - The settings of the Worker
	 */
	async scheduled(_controller: unknown, environment: WorkerEnvironment): Promise<void> {
		const count = await deleteExpiredApplications(environment, new Date());
		console.info(`Expired applications deleted: ${count}`);
	},
};

export default worker;
