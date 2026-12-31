# Sanity Studio

The editorial team of the club maintains the content of the website on <https://hsv-neuwied.sanity.studio>. Only members of the Sanity project get in. The Studio itself is in German.

A merge does not update it: run the `deploy` script below after a change.

The volunteers of the club learn how to maintain the content in the [editing guide](../../docs/editing-guide.md) (German).

## Roles

The project is on the plan Growth (Non-Profit), which has fixed roles. A project administrator invites people under [sanity.io/manage](https://www.sanity.io/manage/project/ovpohq90/members).

| Who | Role in Sanity | May |
| --- | --- | --- |
| Project lead, later a technical deputy | Administrator | Everything, including members, settings and deployments |
| Central editorial team | Editor | Write and publish all content, approve content of others |
| Contributors of the departments | Contributor | Write drafts; an editor checks and publishes them |

Contributors are optional. They can edit drafts of every department: a limit to the own department needs custom roles, which only the Enterprise plan has.

## What is maintained where

| Content | Place in the Studio |
| --- | --- |
| Main menu and the button „Probetraining“ | „Kopf- und Fußzeile“ → „Kopfzeile“ |
| Footer: claim, link groups with contact and social media, last line | „Kopf- und Fußzeile“ → „Fußzeile“ |
| Home page: hero, texts, photos, buttons; the ages of the offer finder | „Startseite und Hauptseiten“ → „Startseite“ |
| Offers: hero, text, questions; the labels and the second button of all profiles | „Startseite und Hauptseiten“ → „Angebote“ |
| Departments, teams and groups, venues | „Abteilungen“, „Mannschaften und Gruppen“, „Sportstätten“ |
| Contact: hero, text, questions; the topics with their addresses and the texts of all contact forms | „Startseite und Hauptseiten“ → „Kontakt“ |
| News, club, partners: hero, text, questions | „Startseite und Hauptseiten“ |
| Help, questions and texts of the online application and of the upload | „Startseite und Hauptseiten“ → „Online-Antrag“, „Antrag hochladen“ |
| Steps, way to the online application, trial training, fees, forms | „Startseite und Hauptseiten“ → „Mitglied werden“ |
| Uploaded images and files: search, tag, replace, delete | „Media“ in the top bar |
| The page for an unknown address: texts and up to four links | „Startseite und Hauptseiten“ → „Fehlerseite (404)“ |
| Imprint, privacy and all other text pages | „Weitere Seiten“ |

The pages under „Startseite und Hauptseiten“ and the header and footer exist exactly once. They cannot be deleted or copied. Names for screen readers, field labels and error messages of forms and the theme switch are part of the code.

## Ressorts of the club

„Ressorts“ are the fields of work with their address and area („Geschäftsführender Vorstand“, „Vorstand“, „Weitere Aufgabe“), „Tätigkeiten“ what somebody does there („Leitung“). Both are assigned on the person only: „Personen“ → „Ansprechpersonen“ → „Zuordnungen“, any number of them, each with a ressort, an activity and an optional note. Publish a new ressort or activity first, then the person. A ressort shows its holders under „Besetzt mit“ without a way to edit them.

News articles can name an author: a person with the switch „Schreibt Meldungen“.

## Four-eyes step

Two kinds of content need a second person before they are published:

- a photo that shows children or teenagers („Wer ist zu sehen?“ in the photo)
- a topic of the board („Vorstandsthema“ in news and pages)

1. The author presses „Freigabe anfragen“. Publishing stays blocked until then and afterwards.
2. Another editor finds the document under „Wartet auf Freigabe“, checks it and presses „Freigeben“. The author cannot do that.
3. „Veröffentlichen“ works again.

A new photo of children needs a new approval, and so does every change of a board topic. Other changes, e.g. a training time, do not. The rules are in `src/lib/review.ts`.

The Studio enforces this step, the Sanity API does not. It protects against mistakes, not against somebody with the role Editor who works around the Studio on purpose.

## How a change reaches the website

The website is static and reads Sanity only while it is built. After „Veröffentlichen“ a change is visible after about two minutes: the webhook fires within seconds and the build takes about one minute. Unpublishing and deleting a document start a build, too. Drafts do not. If a change still is not there after a few minutes, look at the build under „Deployments“ of the Worker in Cloudflare; a failed build keeps the old website online.

Two settings connect both services. Neither lives in this repository:

1. **Cloudflare:** Workers & Pages → `hsv-neuwied-web` → Settings → Builds → Deploy Hooks. One hook with the name `sanity-publish` for the branch `main`. Its URL is a secret: whoever knows it can start builds.
2. **Sanity:** [sanity.io/manage](https://www.sanity.io/manage/project/ovpohq90/api) → API → Webhooks.

| Field               | Value                                                   |
| ------------------- | ------------------------------------------------------- |
| Name                | `Website neu bauen`                                     |
| URL                 | the URL of the deploy hook                              |
| Dataset             | `production`                                            |
| Trigger on          | Create, Update, Delete                                  |
| Filter              | `!(_type in ["sanity.imageAsset", "sanity.fileAsset"])` |
| Projection          | `{_id}`                                                 |
| HTTP method         | `POST`                                                  |
| Drafts and versions | both off                                                |

Changes in a short time do not pile up builds: as long as a build of the hook has not started yet, Cloudflare creates no second one. A change during a running build queues exactly the next one, so the last state always reaches the website. The filter leaves out uploads, which change nothing on the website until a document uses them.

## Commands

```bash
pnpm --filter @hsv-web/studio run dev        # http://localhost:3333
pnpm --filter @hsv-web/studio run validate   # check the schema
pnpm --filter @hsv-web/studio run typegen    # types of the queries of the website
pnpm --filter @hsv-web/studio run deploy     # publish the Studio, needs a Sanity login as administrator
```
