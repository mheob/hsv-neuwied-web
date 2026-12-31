# Betrieb und Notfälle

Anleitung für die Projektleitung und eine spätere technische Vertretung der Website des HSV Neuwied. Stand: 31.12.2026. Die Menüpunkte von GitHub, Cloudflare, Sanity und Microsoft stehen so da, wie die Dienste sie zeigen (Englisch), die im Studio auf Deutsch. **(ungeprüft)** heißt: aus der Dokumentation oder aus Erfahrung, aber nicht im echten Konto nachgesehen. **(ändert sich)** heißt: offene Aufgabe, danach hier nachziehen.

Das Repository ist öffentlich. Hier stehen keine Kontonamen, Personen, Passwörter, Schlüssel oder Hook-Adressen, und das soll so bleiben.

## Schnell finden

| Problem | Abschnitt |
| --- | --- |
| Falscher oder heikler Inhalt ist online | [Falscher Inhalt](#falscher-inhalt-ist-veröffentlicht) |
| Website nicht erreichbar oder veraltet | [Nicht erreichbar](#website-nicht-erreichbar-oder-veraltet) |
| Nach einem Update ist etwas kaputt | [Release zurückrollen](#fehlerhaftes-release-zurückrollen) |
| Änderung erscheint nicht | [Änderung fehlt](#veröffentlichte-änderung-erscheint-nicht) |
| Kontaktformular oder Upload schlägt fehl | [Formulare](#kontaktformular-oder-antrags-upload-schlägt-fehl) |
| Anmeldung mit zweitem Faktor geht nicht | [Zugang verloren](#zweiter-faktor-verloren-oder-admin-nicht-da) |

## Überblick

| Dienst | Wofür | Anmelden | Nötige Rolle |
| --- | --- | --- | --- |
| GitHub | Code, Issues, Prüfungen, Zusammenführen (Kodiak) | [Repository](https://github.com/mheob/hsv-neuwied-web) | Besitzer des Repositorys |
| Cloudflare Workers und Workers Builds | Baut und liefert die Website, nimmt die Formulare an, löscht alte Anträge | [dash.cloudflare.com](https://dash.cloudflare.com) → Workers & Pages → `hsv-neuwied-web` | Administrator, für Mitglieder Super Administrator |
| Sanity | Inhalte und Bilder, Studio für die Redaktion | [Studio](https://hsv-neuwied.sanity.studio), [Verwaltung](https://www.sanity.io/manage/project/ovpohq90) | Redaktion: Editor. Einstellungen und Studio-Deploy: Administrator |
| Microsoft 365: Entra | App-Anmeldung der Website, Benutzer, zweiter Faktor | [entra.microsoft.com](https://entra.microsoft.com) | Global Administrator |
| Microsoft 365: Exchange | Postfach, aus dem die Formulare senden | [admin.exchange.microsoft.com](https://admin.exchange.microsoft.com) | Exchange Administrator, Rechte der App: Gruppe Organization Management |
| Microsoft 365: SharePoint | Hochgeladene Mitgliedsanträge (Site „Mitgliedsanträge“) | [admin.microsoft.com](https://admin.microsoft.com) → Admin centers → SharePoint | SharePoint Administrator. Anträge sehen: Gruppe `HSV Mitgliedsanträge` |
| Domain `hsv-neuwied.de` | Adresse und E-Mail des Vereins | siehe [Noch einzutragen](#noch-einzutragen) | Zugang beim Anbieter |
| SonarQube Cloud, Snyk | Pflichtprüfungen für Pull Requests | Anmeldung über GitHub **(ungeprüft)** | Zugriff auf das Projekt |

Die genannten Rollen reichen nach Dokumentation der Dienste, in den Konten des Vereins sind sie nicht nachgeprüft.

**Domain heute (ändert sich, [#49](https://github.com/mheob/hsv-neuwied-web/issues/49)):** Die neue Website läuft unter <https://hsv-neuwied-web.alex-boehm.workers.dev>. `hsv-neuwied.de` zeigt noch nicht auf sie. Die Nameserver gehören zu `ui-dns` (IONOS), die E-Mail läuft über Exchange Online. **Wer DNS ändert, muss die Einträge für die E-Mail (MX und die übrigen) unverändert mitnehmen**, sonst kommen keine Mails mehr an.

### Wo die Geheimnisse liegen

| Geheimnis | Ort |
| --- | --- |
| `M365_CLIENT_ID`, `M365_CLIENT_SECRET` | Cloudflare: Worker → Settings → Variables and Secrets. Lokal in `apps/web/.dev.vars` (nie ins Git) |
| Adresse des Deploy Hooks `sanity-publish` | Cloudflare: Worker → Settings → Builds → Deploy Hooks, und im Webhook bei Sanity |
| `REBUILD_DEPLOY_HOOK_URL` | Cloudflare: Worker → Settings → Variables and Secrets. Eigener Deploy Hook für den Neubau zum Saison- und Jahreswechsel |
| `SONAR_TOKEN`, `CLAUDE_CODE_OAUTH_TOKEN`, `BOT_PRIVATE_KEY` | GitHub: Repository → Settings → Secrets and variables → Actions |

Alle weiteren Einstellungen stehen in [`apps/web/wrangler.jsonc`](../apps/web/wrangler.jsonc). Wie Mail und SharePoint einmalig eingerichtet wurden, steht in [`apps/web/README.md`](../apps/web/README.md).

## Wie eine Änderung online geht

**Code**

1. Branch anlegen, Pull Request öffnen.
2. Pflichtprüfungen: `Check`, `Conventional Commits`, SonarCloud, Snyk, `Workers Builds`. Jeder Branch bekommt eine Vorschau-Adresse.
3. **Kodiak führt jeden grünen Pull Request selbst zusammen (Squash).** Soll er noch warten: als Draft öffnen. Große Versionssprünge (Label `major ⚠️`) warten immer.
4. Workers Builds baut `main` und stellt die Website online.

Dateien mit Code Owner ([`.github/CODEOWNERS`](../.github/CODEOWNERS), fast alle) brauchen bei Pull Requests anderer die Freigabe des Besitzers **(ungeprüft)**.

**Achtung:** Vorschauen nutzen dieselben Secrets wie die echte Website. Ein Formular in der Vorschau verschickt echte Mails und speichert echte Anträge.

**Inhalt:** „Veröffentlichen“ im Studio → Webhook von Sanity → Deploy Hook von Cloudflare → neuer Build. Nach etwa zwei Minuten online. Das gilt auch beim Löschen und Zurückziehen, nicht für Entwürfe. Details: [`apps/studio/README.md`](../apps/studio/README.md#how-a-change-reaches-the-website).

**Studio:** Ein Merge aktualisiert es nicht. Nach Änderungen in `apps/studio` von Hand, mit Sanity-Rolle Administrator:

```bash
pnpm install
pnpm --filter @hsv-web/studio exec sanity login
pnpm --filter @hsv-web/studio run deploy
```

## Sicherungen und Wiederherstellen

| Was | Wo gesichert | Grenze |
| --- | --- | --- |
| Code und Einstellungen im Repository | Git (GitHub und jede lokale Kopie) | Issues und Secrets sind nicht in Git |
| Inhalte und Bilder | Sanity, Verlauf 90 Tage. Sonst nur eigene Exporte | **Der Tarif Growth hat keine automatischen Backups** |
| Mitgliedsanträge | nur SharePoint | werden nach 90 Tagen **endgültig** gelöscht, ohne Sicherung |
| Einstellungen bei Cloudflare, Sanity, Microsoft | nirgends, nur beschrieben | neu einrichten nach den READMEs |

### Code

Komplette Kopie ziehen: `git clone --mirror https://github.com/mheob/hsv-neuwied-web.git`. Ein gelöschtes Repository lässt sich 90 Tage lang wiederherstellen: GitHub → Settings (des Kontos) → Repositories → Deleted repositories → Restore.

### Inhalte exportieren

Regelmäßig und vor größeren Umbauten, im Hauptverzeichnis des Repositorys:

```bash
pnpm install
pnpm --filter @hsv-web/studio exec sanity login
pnpm --filter @hsv-web/studio exec sanity datasets export production ~/hsv-sanity-$(date +%F).tar.gz
```

Die Datei enthält Dokumente samt Entwürfen und die Bilder und Dateien, also **personenbezogene Daten**. Geschützt im Verein ablegen, nie ins Repository und nicht in die Site „Mitgliedsanträge“ (dort wird alles nach 90 Tagen gelöscht).

### Inhalte wiederherstellen

Einzelne Dokumente immer zuerst über den Verlauf, siehe [Falscher Inhalt](#falscher-inhalt-ist-veröffentlicht). Ein Import ist der letzte Weg:

1. Zuerst den jetzigen Stand exportieren.
2. Importieren. `--replace` **überschreibt** Dokumente mit gleicher ID mit dem alten Stand. Später neu angelegte Dokumente bleiben.

```bash
pnpm --filter @hsv-web/studio exec sanity datasets import /voller/pfad/export.tar.gz -d production --replace
```

3. Im Studio prüfen. Prüfen, ob ein Build gestartet ist.

### Mitgliedsanträge

- Die Website löscht jede Nacht alle Ordner, die 90 Tage alt sind, am Papierkorb vorbei. Nicht wiederherstellbar, so steht es in der Datenschutzerklärung. Was dauerhaft gebraucht wird, übernimmt die Verwaltung vorher in ihre Unterlagen.
- Von Hand gelöscht: Site → Site contents → Recycle bin, bis zu 93 Tage **(ungeprüft an dieser Site)**. Ein wiederhergestellter Ordner wird trotzdem 90 Tage nach Eingang gelöscht.

## Wenn etwas kaputt ist

### Website nicht erreichbar oder veraltet

**Symptom:** Fehlerseite, keine Antwort, fehlende Bilder oder alter Stand.

1. Adresse in einem anderen Netz oder Gerät öffnen.
2. Störungsseiten ansehen: [Cloudflare](https://www.cloudflarestatus.com), [Sanity](https://www.sanity-status.com) (Bilder kommen von dort), [GitHub](https://www.githubstatus.com), [Microsoft](https://status.cloud.microsoft) (nur Formulare).
3. Cloudflare → Worker → Deployments: Wann wurde zuletzt ausgeliefert?

**Beheben:** Störung beim Anbieter abwarten. Kaputt seit einem Deployment: [zurückrollen](#fehlerhaftes-release-zurückrollen). Veraltet: [Änderung fehlt](#veröffentlichte-änderung-erscheint-nicht).

### Build schlägt fehl

**Symptom:** `Workers Builds` ist rot oder eine Änderung bleibt aus. Die alte Website bleibt dabei online.

1. Cloudflare → Worker → Deployments → View build history → letzten Build öffnen, Log von unten lesen.
2. Ursache einordnen:
   - **Inhalt:** Die Meldung nennt fehlende Inhalte, etwa Kopfzeile, Fußzeile oder Startseite. Im Studio wiederherstellen und veröffentlichen.
   - **Code:** Der Build scheitert seit einem Merge. Pull Request [zurücknehmen](#fehlerhaftes-release-zurückrollen).
   - **Störung:** Zeitüberschreitung oder Netzfehler. Beim Build **Retry build** wählen.

### Veröffentlichte Änderung erscheint nicht

1. Fünf Minuten warten, Seite neu laden.
2. Im Studio: Wirklich veröffentlicht, nicht nur Entwurf? Wartet es auf Freigabe? Ist auch die Zielseite veröffentlicht (Links auf unveröffentlichte Seiten werden weggelassen)?
3. Cloudflare → View build history: Gibt es einen Build nach der Veröffentlichung?
   - Ja, rot: [Build schlägt fehl](#build-schlägt-fehl).
   - Nein: [Webhook steht](#webhook-steht).

### Webhook steht

**Symptom:** Nach „Veröffentlichen“ startet kein Build.

1. [sanity.io/manage](https://www.sanity.io/manage/project/ovpohq90/api) → API → Webhooks → `Website neu bauen`: Ist der Status eingeschaltet?
2. Im Menü mit den drei Punkten das Protokoll der Zustellversuche öffnen. Alternativ `pnpm --filter @hsv-web/studio exec sanity hooks logs`.
3. Cloudflare → Worker → Settings → Builds → Deploy Hooks: Gibt es `sanity-publish` für den Branch `main`?

**Beheben:** Einschalten, oder den Deploy Hook löschen, neu anlegen und die neue Adresse im Webhook eintragen. Alle Werte: [Tabelle im Studio-README](../apps/studio/README.md#how-a-change-reaches-the-website). Sofort bauen: beim letzten Build von `main` **Retry build**.

### Kontaktformular oder Antrags-Upload schlägt fehl

**Symptom:** Besucher sehen eine Fehlermeldung, oder Mails bleiben aus.

1. Fehlt das Formular ganz: Ist im Studio „Kontakt“ bzw. „Online-Antrag“ und „Antrag hochladen“ veröffentlicht?
2. Kommt nur die Mail nicht an: Spam-Ordner prüfen. Ein Antrag kann trotzdem in SharePoint liegen, dort nachsehen.
3. Cloudflare → Worker → Observability, nach `Microsoft 365` oder `settings are missing` suchen.

| Meldung | Ursache | Beheben |
| --- | --- | --- |
| `sign-in failed … invalid_client` | Client Secret abgelaufen oder falsch | [Secret erneuern](#client-secret-erneuern) |
| `settings are missing` | Secret oder Variable fehlt | in Cloudflare unter Variables and Secrets bzw. in `wrangler.jsonc` nachtragen |
| `sending failed: 403` | Senderecht in Exchange fehlt | [Einrichtung Mail](../apps/web/README.md#setup-in-microsoft-365), Änderungen brauchen bis zu zwei Stunden |
| `storing failed: 403` oder `404` | Zugriff auf die Site oder Bibliothek fehlt | [Einrichtung SharePoint](../apps/web/README.md#setup-in-sharepoint) |
| `recipients of the forms are missing` | Liste der Empfänger fehlt im Build | neu bauen (**Retry build**) |
| `expired applications are still there` | Nächtliches Löschen gescheitert | am nächsten Tag prüfen, sonst alte Ordner von Hand löschen |

Einzelne Besucher mit „zu viele“: höchstens fünf Sendungen pro Minute, kurz warten.

Zum Testen mit `apps/web/.dev.vars` (beide nutzen das echte Microsoft 365):

```bash
pnpm --filter @hsv-web/web run mail:test name@hsv-neuwied.de
pnpm --filter @hsv-web/web run applications:test   # legt einen Testantrag an und löscht ihn
```

Bis die Formulare wieder gehen, erreichen Interessierte den Verein über die E-Mail-Adressen auf der Website.

### Falscher Inhalt ist veröffentlicht

**Sofort, wenn Kinder, private Daten oder ein Foto ohne Einwilligung betroffen sind:**

1. Dokument im Studio öffnen → Menü am Button „Veröffentlichen“ → **Unveröffentlichen**. Seiten, die es nur einmal gibt (etwa die Startseite), lassen sich nicht zurückziehen: Inhalt entfernen und veröffentlichen.
2. Bild oder Datei zusätzlich unter „Media“ löschen, nachdem kein Dokument es mehr nutzt. Sonst bleibt es unter seiner direkten Adresse abrufbar **(ungeprüft, wie lange ein Zwischenspeicher sie danach noch liefert)**. Ein gelöschtes Bild kommt nicht über den Verlauf zurück **(ungeprüft)**.
3. Nach zwei Minuten auf der Website prüfen.

**Früheren Stand wiederherstellen (bis 90 Tage):**

1. Dokument öffnen → unten auf den Status (z. B. „Veröffentlicht vor …“) klicken → Reiter **Verlauf**.
2. Den richtigen Stand wählen → **Wiederherstellen**.
3. Prüfen → **Veröffentlichen** (ggf. mit Freigabe durch eine zweite Person).

**Gelöschtes Dokument:** seine alte Adresse im Studio öffnen (Browserverlauf) → **Letzte Version wiederherstellen** **(ungeprüft)** → veröffentlichen.

### Fehlerhaftes Release zurückrollen

1. **Webhook ausschalten** (Sanity → API → Webhooks → Status). Sonst baut die nächste Veröffentlichung wieder den kaputten Stand von `main`. Nichts an `main` zusammenführen.
2. Cloudflare → Worker → Deployments → bei der letzten guten Version die drei Punkte → **Rollback**. Oder:

```bash
pnpm --filter @hsv-web/web exec wrangler login
pnpm --filter @hsv-web/web exec wrangler deployments list
pnpm --filter @hsv-web/web exec wrangler rollback <version-id> -m "Grund"
```

3. Website und beide Formulare prüfen. Eine alte Version bringt auch den alten Inhalt mit, und vermutlich die damaligen Secrets **(ungeprüft)**.
4. Code dauerhaft reparieren: auf GitHub im zusammengeführten Pull Request **Revert** → neuen Pull Request öffnen, Titel `Revert "…"` so lassen.
5. Nach dem Merge und grünem Build: **Webhook wieder einschalten** und einmal etwas veröffentlichen oder **Retry build**.

### Client Secret erneuern

**Symptom:** Alle Formulare scheitern mit `invalid_client`. Besser vorher erneuern.

1. Entra admin center → App registrations → `HSV Website Mail` → Certificates & secrets → Client secrets → **New client secret**. Höchstens 24 Monate. Den **Value** sofort kopieren, er wird nur einmal angezeigt.
2. In Cloudflare ersetzen (fragt nach dem Wert, stellt sofort um):

```bash
pnpm --filter @hsv-web/web exec wrangler login
pnpm --filter @hsv-web/web exec wrangler secret put M365_CLIENT_SECRET
```

Oder im Dashboard: Worker → Settings → Variables and Secrets, danach **Deploy**.

3. Kontaktformular auf der Website an eine eigene Adresse testen.
4. Altes Secret in Entra löschen.
5. Neues Ablaufdatum unter [Noch einzutragen](#noch-einzutragen) und im Kalender vermerken.

### Zweiter Faktor verloren oder Admin nicht da

| Dienst | Zweiter Faktor verloren |
| --- | --- |
| Microsoft 365 | Ein anderer Admin: Entra → Users → Person → Authentication methods → **Require re-register MFA**. Gibt es keinen: Notfallkonto, sonst Microsoft-Support **(ungeprüft)** |
| GitHub | [Wiederherstellungscode oder Account Recovery](https://docs.github.com/en/authentication/securing-your-account-with-two-factor-authentication-2fa/recovering-your-account-if-you-lose-your-2fa-credentials) |
| Cloudflare | Backup Code, sonst [Account Recovery](https://developers.cloudflare.com/fundamentals/user-profiles/2fa/) |
| Sanity | Beim Anbieter, über den angemeldet wird, oder ein anderer Administrator lädt neu ein **(ungeprüft)** |

**Admin fällt länger aus.** Ohne ihn läuft weiter: Website, Formulare, Löschen der Anträge, Arbeit und Veröffentlichen der Redaktion. Nicht möglich ohne zweiten Admin: Secret erneuern, zurückrollen, Studio aktualisieren, Personen einladen, Code ändern.

Es gibt noch **keine technische Vertretung** ([#11](https://github.com/mheob/hsv-neuwied-web/issues/11)). Sobald sie benannt ist:

- Cloudflare → Members → Invite members
- Sanity → Project → Members, Rolle Administrator
- Microsoft: eigenes Admin-Konto mit zweitem Faktor
- GitHub: Das Repository gehört einem persönlichen Konto. Mitarbeitende bekommen dort keine Besitzerrechte, für eine echte Vertretung müsste es in eine Organisation umziehen (Entscheidung der Projektleitung)
- Domain: Zugang beim Anbieter

## Wiederkehrende Aufgaben

| Wann | Was |
| --- | --- |
| Vor Ablauf, spätestens alle 24 Monate | [Client Secret erneuern](#client-secret-erneuern) |
| Jährlich | Domain: Laufzeit, Zahlung und Zugang prüfen |
| Jährlich | Zweiter Faktor, Wiederherstellungscodes und Admin-Liste prüfen |
| Monatlich (Vorschlag) | [Inhalte exportieren](#inhalte-exportieren) |
| Donnerstags | Renovate öffnet Updates. Prüfen, was nicht von selbst zusammengeführt wurde: große Versionen (`major ⚠️`), `vite-plus` (vorher `vp migrate`), das Dependency Dashboard |
| Wenn es erscheint | Dependabot öffnet nur Sicherheits-Updates. Bald bearbeiten |
| Montags | Der Workflow „Update lists“ aktualisiert Banken und Postleitzahlen per Pull Request |
| Zum Ablaufdatum | Ausnahmen in [`apps/web/.snyk`](../apps/web/.snyk) neu bewerten |
| **1. Juli und 1. Januar** | Saison- und Jahreswechsel, siehe unten |

### Saison- und Jahreswechsel

Jahrgänge und Saison werden beim Bauen berechnet. Der nächtliche Lauf des Workers startet deshalb am 1. Juli und am 1. Januar morgens selbst einen Build. Dafür muss das Secret `REBUILD_DEPLOY_HOOK_URL` gesetzt sein ([Einrichtung](../apps/web/README.md), ändert sich, [#67](https://github.com/mheob/hsv-neuwied-web/issues/67)).

1. Cloudflare → View build history: Gab es am Morgen einen Build von `main`? Wenn nicht: letzter Build → **Retry build**, oder im Studio etwas ändern und veröffentlichen.
2. Jugendangebote und Angebotsfinder auf der Website prüfen: Jahrgänge und Saison.
3. Am 1. Juli die Redaktion bitten, Trainingszeiten, Ansprechpersonen und Mannschaften anzupassen.

## Noch einzutragen

Das weiß nur die Projektleitung. Nichts davon raten. Personen und Kontonamen nicht hier eintragen, sondern intern ablegen und hier nur den Ablageort nennen.

- [ ] Ablaufdatum des Client Secrets
- [ ] Registrar der Domain, Vertragsinhaber, Verlängerung und wo DNS verwaltet wird
- [ ] Technische Vertretung (zurückgestellt, [#11](https://github.com/mheob/hsv-neuwied-web/issues/11))
- [ ] Ablageort der Wiederherstellungscodes und Zugangsdaten
- [ ] Gibt es ein Notfallkonto in Microsoft 365, und wo liegen seine Zugangsdaten?
- [ ] Anmeldeweg bei Sanity, Cloudflare und den Prüfdiensten
- [ ] Ablageort und Rhythmus der Inhalts-Exporte
- [ ] Wen bei einem Datenschutzvorfall informieren (Vorstand, Aufsichtsbehörde)
