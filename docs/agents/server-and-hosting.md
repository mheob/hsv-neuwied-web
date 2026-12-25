# Server code and hosting

- The site is static and runs as Cloudflare Workers static assets (`apps/web/wrangler.jsonc`, `assets.directory` is `./dist`). Add the `@astrojs/cloudflare` adapter only when a page needs server code.
- Server code for the forms lives in `apps/web/src/server`. The Worker answers `/api/*` and leaves everything else to the static files.
- Mails go through `sendMail` (Microsoft 365, club addresses only); never log what a visitor entered. The contact forms only name an id of their recipient; the Worker looks the address up in `contact-recipients.json`, which the build writes from Sanity. The setup is described in `apps/web/README.md`.
- The upload of a signed application goes to `/api/application`. The Worker stores it in a protected SharePoint library (`application-store.ts`), one folder per upload, tells the administration by mail without the name of the member, and deletes every folder after 90 days (`scheduled` in `worker.ts`, once a day). Everything that belongs to an application goes into its folder, so it is deleted together. Nothing of it goes to Sanity.
- An applicant without a printer can send the filled-in PDF to a coach: `/api/application/coach` (`coach-mail.ts`) mails it to the address of the team or group and stores nothing. The form names only an id, like the contact forms; the addresses are in `contact-recipients.json`, too.
- The Worker may only use 10 ms of computing time per request on Cloudflare's free plan, so the browser creates the PDF (it takes 35 to 140 ms) and makes photos smaller.
- Previews and production come from Cloudflare Workers Builds (Git integration), not from a GitHub Actions workflow, so no Cloudflare token lives in this repository. Build settings there: root directory `/`, build command `pnpm run build`, deploy command `pnpm --filter @hsv-web/web exec wrangler deploy`.
- A webhook of Sanity starts a build through a deploy hook of Cloudflare after content is published or removed. Both are set up in the web interfaces, `apps/studio/README.md` describes the values. The URL of the hook is a secret and never goes into this repository.
- Search engines see the site at `siteUrl` (`apps/web/src/seo/site.ts`): canonical URLs, sitemap and `robots.txt` use it. `public/_headers` keeps the `workers.dev` addresses out of them.
- The build writes the sitemap with `lastmod` from Sanity and fails when it does not match the built pages. A new type of page gets its date in `src/seo/last-modified.ts`.
- The build of `apps/web` is not cached by Turbo, because the content can change without a change of the code.
