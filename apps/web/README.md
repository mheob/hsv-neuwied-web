# Website

The public website: a static Astro build, served by a Cloudflare Worker. The commands are in the [README of the repository](../../README.md).

## Rebuild for a new season or year

Birth years are computed while the site is built: for youth teams from the season, which changes on 1 July, for all others from the calendar year. So the site has to be built again on both days. The nightly run of the Worker (`17 2 * * *`, UTC) does that: on 1 January it starts at 03:17 and on 1 July at 04:17 German time, and sends one POST to a deploy hook of Workers Builds (`src/server/scheduled-rebuild.ts`). The build reads the date in German time, so it sees the new season and year.

A failed call is not repeated. It appears as an error in Cloudflare: Workers & Pages → `hsv-neuwied-web` → Observability. Any later build repairs the pages, for example the one after publishing in the Studio.

### Setup in Cloudflare

Done once. The URL of the hook is a secret: whoever knows it can start builds.

1. Cloudflare dashboard → Workers & Pages → `hsv-neuwied-web` → Settings → Builds → Deploy Hooks. Create a hook of its own with the name `new-season-or-year` and the branch `main`, then copy its URL.
2. Settings → Variables and Secrets → Add → type Secret, name `REBUILD_DEPLOY_HOOK_URL`, value the URL → Deploy.

Without the secret the nightly runs of those two days only log an error.

### Try it without waiting

This runs the Worker on your machine as if it were the night of 1 July, and it starts a real build of `main`, which goes to production.

1. Put the URL of the hook into `apps/web/.dev.vars` as `REBUILD_DEPLOY_HOOK_URL`. The nightly deletion runs, too: with `M365_CLIENT_ID` and `M365_CLIENT_SECRET` in that file it deletes expired applications for real, like every night in production. Without them it fails, after the hook has been called.
2. Start the Worker:

   ```bash
   pnpm --filter @hsv-web/web run preview:worker
   ```

3. In a second terminal, trigger the run. `time` is 1 July 2027, 04:17 German time, in milliseconds:

   ```bash
   curl "http://localhost:8787/cdn-cgi/local/scheduled?time=1814408220000"
   ```

4. The first terminal shows `Rebuild for season 2027/28, year 2027 started`, and the build appears under Workers & Pages → `hsv-neuwied-web` → Deployments. Without the two `M365` values `curl` answers `exception` because of the deletion; the rebuild has worked all the same. Then remove the URL from `.dev.vars` again.

This checks the code and the hook, not the secret stored in Cloudflare: the dashboard cannot start a cron trigger by hand.

## Mail

The forms send their mails through the club's Microsoft 365: `sendMail` in `src/server/mail.ts` signs in as an app and sends through Microsoft Graph. The code of the Worker (`src/server/worker.ts`) answers `/api/*` and leaves everything else to the static files.

- The app may send from one mailbox, `website@hsv-neuwied.de`, and may not read any. Exchange enforces that, not the code.
- Recipients are club addresses only. The address of a visitor goes into the reply address.
- No copy stays in the mailbox of the website, and errors carry only the code of Microsoft, never what a visitor entered.

### Contact form

`/kontakt` lets the visitor choose a topic, the profile of a team or group with an address has a form of its own. Both send to `/api/contact` (`src/server/contact.ts`).

- The form sends the id of a topic or group, never an address. The build writes the addresses to `/contact-recipients.json`, and the Worker reads them there. Topics, addresses and texts are maintained under „Kontakt“ in the Studio, the address of a group in its profile. Without a published „Kontakt“ there is no form at all.
- Against spam: a hidden field that only programs fill in, and at most five messages per minute and visitor (`CONTACT_LIMITER` in `wrangler.jsonc`). No captcha.
- The form works without JavaScript, too. The Worker then leads back to the page.

### Settings

| Name | Place |
| --- | --- |
| `M365_APPLICATIONS_DRIVE`, `M365_SENDER`, `M365_TENANT` | `vars` in `wrangler.jsonc` |
| `M365_CLIENT_ID`, `M365_CLIENT_SECRET` | Secrets of the Worker: Cloudflare dashboard → Workers & Pages → `hsv-neuwied-web` → Settings → Variables and Secrets. For local use in `.dev.vars` (copy `.dev.vars.example`) |
| `REBUILD_DEPLOY_HOOK_URL` | Secret of the Worker, see [above](#rebuild-for-a-new-season-or-year) |

Preview URLs use the same secrets, so a preview sends real mails and stores real applications.

Send a test mail with the local settings:

```bash
pnpm --filter @hsv-web/web run mail:test name@hsv-neuwied.de
```

### Setup in Microsoft 365

Done once by a Global Administrator, or by somebody who may register apps and is in the Exchange role group Organization Management.

1. Exchange admin center → Recipients → Mailboxes → Add a shared mailbox: `website@hsv-neuwied.de`, alias `website`.
2. Entra admin center → App registrations → New registration: `HSV Website Mail`, single tenant, no redirect URI. Do **not** add `Mail.Send` under API permissions: it would allow every mailbox and add up with the limited right below.
3. In the app: Certificates & secrets → New client secret. Note the expiry date.
4. Take the Application ID and the Object ID from Entra admin center → Enterprise applications → `HSV Website Mail` (App registrations shows a different Object ID) and grant the right to send, limited to the mailbox:

   ```powershell
   Connect-ExchangeOnline
   $appId = "<application id>"
   $objectId = "<object id>"
   New-ServicePrincipal -AppId $appId -ObjectId $objectId -DisplayName "HSV Website Mail"
   New-ManagementScope -Name "HSV Website Mailbox" -RecipientRestrictionFilter "Alias -eq 'website'"
   New-ManagementRoleAssignment -App $objectId -Role "Application Mail.Send" -CustomResourceScope "HSV Website Mailbox"
   Test-ServicePrincipalAuthorization -Identity $objectId -Resource website@hsv-neuwied.de
   ```

   `InScope` has to be `True` for this mailbox and `False` for any other. A change takes up to two hours to apply.

## Applications

`/mitglied-werden/antrag` creates the filled-in PDF in the browser and transmits nothing, unless the applicant asks for the mail to a coach (below). After signing it on paper, applicants hand it in at `/mitglied-werden/hochladen`, together with the passport photo if they play football. The page makes photos smaller and sends everything to `/api/application` (`src/server/application.ts`). The Worker stores it in a SharePoint site that holds nothing but applications.

- Each upload is a folder at the top of the library, and the names follow the filing policy of the club (`Richtlinie_Ablage`): the folder `2027-01-31_Mustermann-Erika_18-05-09` contains `2027-01-31_Antrag_Mitgliedschaft-Mustermann-Erika.pdf` (or `…_01.jpg` and so on for photos of several pages) and `2027-01-31_Foto_Passbild-Mustermann-Erika_01.jpg`. The date is the day of receipt. The administration opens or downloads the files there; there is no export.
- `APPLICATION_RECIPIENT` gets a mail with the time and a link to the library, without the name of the member. If only the mail fails, the application is stored all the same and the failure is logged.
- Once a night (`triggers` in `wrangler.jsonc`) the Worker deletes every folder that was created 90 days ago or earlier, past the recycle bin. This applies to everything at the top of the library, so nothing else may be kept there. A failed run is listed in Cloudflare: Workers & Pages → `hsv-neuwied-web` → Observability; the next night tries again.
- What an applicant entered never appears in a log, and nothing of it goes to Sanity.
- Against misuse: only PDF and JPEG files, at most ten and 15 MB together, and five uploads per minute and visitor (`APPLICATION_LIMITER`).

### Mail to a coach

Who cannot print sends the filled-in PDF to the coach of the team or group, who prints it for the signature. The form sends it to `/api/application/coach` (`src/server/coach-mail.ts`), and only when the applicant presses the button.

- The mail goes to the address of the team or group in its profile. The Studio requires one; a team or group without is not offered. The form suggests the team that fits the department and the birth year.
- The PDF contains the bank data, never the passport photo. The mail asks the coach to delete it after printing, and the subject does not name the member.
- Nothing is stored: no copy in the mailbox of the website, nothing in SharePoint.
- The texts are maintained in the Studio under „Online-Antrag“ → „Formular“ → „Antrag an den Trainer senden“. Without them the form does not offer the mail.
- Against misuse: only PDF files of up to 2 MB, only to the addresses from the build, and `APPLICATION_LIMITER` as above.

### Setup in SharePoint

Done once by a Global Administrator, after the setup of the mail.

1. Entra admin center → Groups → New group: type Security, `HSV Mitgliedsanträge`. Add the people of the administration by name, nobody else.
2. Every member of the group needs a second factor. The Conditional Access policies of the club only cover administrators, so switch it on for each person: Entra admin center → Users → All users → Per-user MFA → Enable MFA. Do the same for everybody who joins the group later.
3. SharePoint admin center → Sites → Active sites → Create → Communication site: `Mitgliedsanträge`, address `/sites/mitgliedsantraege`. This kind of site has no Microsoft 365 group that others could join.
4. Active sites → the site → Settings → External file sharing: „Only people in your organization“.
5. On the site: Settings (gear) → Site permissions. Add the group `HSV Mitgliedsanträge` as site members and nobody as visitors. Under „Change how members can share“ allow only site owners to share and switch off access requests.
6. Microsoft Purview: no retention policy or label may cover the site, otherwise deleted files are kept.
7. Entra admin center → App registrations → `HSV Website Mail` → API permissions → Add → Microsoft Graph → Application permissions: `Sites.Selected`, then „Grant admin consent“. On its own this gives access to no site. Do **not** add `Sites.ReadWrite.All` or `Files.ReadWrite.All`, they would open every site of the club.
8. Give the app this one site and read the id of its library:

   ```powershell
   Connect-MgGraph -Scopes "Sites.FullControl.All"
   $site = Get-MgSite -SiteId "<tenant>.sharepoint.com:/sites/mitgliedsantraege"
   $app = @{ application = @{ id = "<application id>"; displayName = "HSV Website Mail" } }
   New-MgSitePermission -SiteId $site.Id -BodyParameter @{ roles = @("write"); grantedToIdentities = @($app) }
   Get-MgSiteDrive -SiteId $site.Id | Select-Object Name, Id
   Disconnect-MgGraph
   ```

9. Put the `Id` of the library into `M365_APPLICATIONS_DRIVE` in `wrangler.jsonc` and check the setup. The command stores an invented application and deletes it for good:

   ```bash
   pnpm --filter @hsv-web/web run applications:test
   ```

## Renew the client secret

Mails and applications use the same secret. The sign-in fails with `invalid_client` once it has expired. Before that, create a new client secret in the app, replace `M365_CLIENT_SECRET` in Cloudflare, send a test mail and delete the old secret in Entra.
