# Server code and hosting

- The site is static and runs as Cloudflare Workers static assets (`apps/web/wrangler.jsonc`, `assets.directory` is `./dist`). Add the `@astrojs/cloudflare` adapter only when a page needs server code.
- Server code for the forms lives in `apps/web/src/server`. The Worker answers `/api/*` and leaves everything else to the static files.
- Mails go through `sendMail` (Microsoft 365, club addresses only); never log what a visitor entered. The contact forms only name an id of their recipient; the Worker looks the address up in `contact-recipients.json`, which the build writes from Sanity. The setup is described in `apps/web/README.md`.
- Previews and production come from Cloudflare Workers Builds (Git integration), not from a GitHub Actions workflow, so no Cloudflare token lives in this repository. Build settings there: root directory `/`, build command `pnpm run build`, deploy command `pnpm --filter @hsv-web/web exec wrangler deploy`.
- A webhook of Sanity starts a build through a deploy hook of Cloudflare after content is published or removed. Both are set up in the web interfaces, `apps/studio/README.md` describes the values. The URL of the hook is a secret and never goes into this repository.
- The build of `apps/web` is not cached by Turbo, because the content can change without a change of the code.
