# Website

The public website: a static Astro build, served by a Cloudflare Worker. The commands are in the [README of the repository](../../README.md).

## Mail

The forms send their mails through the club's Microsoft 365: `sendMail` in `src/server/mail.ts` signs in as an app and sends through Microsoft Graph. The code of the Worker (`src/server/worker.ts`) answers `/api/*` and leaves everything else to the static files.

- The app may send from one mailbox, `website@hsv-neuwied.de`, and may not read any. Exchange enforces that, not the code.
- Recipients are club addresses only. The address of a visitor goes into the reply address.
- No copy stays in the mailbox of the website, and errors carry only the code of Microsoft, never what a visitor entered.

### Settings

| Name | Place |
| --- | --- |
| `M365_SENDER`, `M365_TENANT` | `vars` in `wrangler.jsonc` |
| `M365_CLIENT_ID`, `M365_CLIENT_SECRET` | Secrets of the Worker: Cloudflare dashboard → Workers & Pages → `hsv-neuwied-web` → Settings → Variables and Secrets. For local use in `.dev.vars` (copy `.dev.vars.example`) |

Preview URLs use the same secrets, so a preview sends real mails.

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

### Renew the client secret

The sign-in fails with `invalid_client` once the secret has expired. Before that, create a new client secret in the app, replace `M365_CLIENT_SECRET` in Cloudflare, send a test mail and delete the old secret in Entra.
