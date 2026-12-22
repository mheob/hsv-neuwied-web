# Sanity Studio

The editorial team of the club maintains the content of the website on <https://hsv-neuwied.sanity.studio>. Only members of the Sanity project get in. The Studio itself is in German.

A merge does not update it: run the `deploy` script below after a change.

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
| Hero, buttons and texts of the home page | „Startseite und Hauptseiten“ → „Startseite“ |
| Offers, news, club, partners, contact: hero, text, questions | „Startseite und Hauptseiten“ |
| Steps, trial training, fees, forms | „Startseite und Hauptseiten“ → „Mitglied werden“ |
| Imprint, privacy and all other text pages | „Weitere Seiten“ |

The documents in the first five rows exist exactly once. They cannot be deleted or copied. Names for screen readers, labels and messages of forms and the theme switch are part of the code.

## Four-eyes step

Two kinds of content need a second person before they are published:

- a photo that shows children or teenagers („Wer ist zu sehen?“ in the photo)
- a topic of the board („Vorstandsthema“ in news and pages)

1. The author presses „Freigabe anfragen“. Publishing stays blocked until then and afterwards.
2. Another editor finds the document under „Wartet auf Freigabe“, checks it and presses „Freigeben“. The author cannot do that.
3. „Veröffentlichen“ works again.

A new photo of children needs a new approval, and so does every change of a board topic. Other changes, e.g. a training time, do not. The rules are in `src/lib/review.ts`.

The Studio enforces this step, the Sanity API does not. It protects against mistakes, not against somebody with the role Editor who works around the Studio on purpose.

## Commands

```bash
pnpm --filter @hsv-web/studio run dev        # http://localhost:3333
pnpm --filter @hsv-web/studio run validate   # check the schema
pnpm --filter @hsv-web/studio run typegen    # types of the queries of the website
pnpm --filter @hsv-web/studio run deploy     # publish the Studio, needs a Sanity login as administrator
```
