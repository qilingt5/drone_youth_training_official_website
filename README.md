# Skyward Youth Drone Academy: website and admin

A Next.js (App Router, TypeScript) website and staff admin panel for a civilian youth STEM drone education program. The program uses consumer-grade recreational training drones.

- **Public site** (`/en`, `/es`, `/fr`, `/zh`, `/ar`): hero, program catalog, the **educational and cultural value** section, curriculum stages, a video, safety, gallery, testimonials, FAQ, and a trial-class enquiry form.
- **Admin panel** (`/admin`): dashboard, program (course) management, a WordPress-style **media library** (drag-and-drop uploads) and **site images** screen (hero background, video cover, gallery), enquiry inbox, a **translation importer and editor**, and a **marketing playbook**.
- **i18n**: every English UI string is rendered through a printf-style `format()` helper. `npm run i18n:export` writes `i18n/en.json`, and the admin panel imports a translated copy for each language.

## Quick start

```bash
npm install
cp .env.example .env    # set ADMIN_PASSWORD and SESSION_SECRET
npm run dev             # http://localhost:3000 → redirects to /en
```

In development without `.env`, the admin password is `admin`; the login page says so. In production, the admin panel stays locked until both `ADMIN_PASSWORD` and `SESSION_SECRET` are set.

| Script | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run i18n:export` | Write every English string to `i18n/en.json` (`-- --out path` to choose a file) |
| `npm run i18n:check` | CI check: unknown keys, hard-coded JSX text, stale `en.json` |
| `npm test` | Unit tests for the formatter, translator and export |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run photos:download` | Download the Wikimedia Commons photos into `public/photos/` |

## Multilingual workflow

### 1. The formatter: `src/i18n/format.ts`

```ts
format("Hello, %s!", "Ana")         // "Hello, Ana!"
format("Ages %d–%d", 8, 18)         // "Ages 8–18"
format("%2$s before %1$s", "B", "A")// "A before B"  ← positional, for translators
format("%d%%", 97)                  // "97%"
```

Supported tokens are `%s`, `%d`, `%%` and the positional forms `%1$s` and `%1$d`. Missing arguments render as empty strings, so a bad translation can't crash a page.

### 2. All UI text goes through `t()`

English source strings live in **`src/i18n/en.ts`**, a flat `key → template` map. Components call:

```tsx
const { t } = await loadLocale(locale);          // server components
const t = createTranslator(messages);            // client components (dictionary passed as a prop)

<p>{t("hero.subtitle", 8, 18)}</p>
<p>{t("enroll.success", name, 2)}</p>
```

`t()` looks up the active locale, checks that the translation's placeholders match English, falls back to English if they don't, and renders the result through `format()`. Labels, `alt` text, `aria-label`s, metadata and the admin UI all use it. The only exceptions are language endonyms ("Español", "中文") and admin-entered data such as enquiry names.

`npm run i18n:check` enforces this with a TypeScript AST scan. It fails on any literal JSX text, on hard-coded `alt`/`title`/`placeholder`/`aria-label`, and on `t()` keys that don't exist.

### 3. Export `en.json`

```bash
npm run i18n:export
# Wrote 394 English strings (370 UI + 24 content: programs and image alt text) to i18n/en.json
```

`en.json` is a flat `{ "key": "English text" }` object, the format most translation tools and agencies accept. It also contains admin-managed program titles and summaries (`content.course.<id>.title` / `.summary`) and the alt text of every media library image (`content.media.<id>.alt`, uploads included), so this content is translated through the same pipeline. Admins can download the same file from **Admin → Translations → Download en.json**; both paths call `buildEnglishExport()`.

### 4. Import translations in the admin panel

Translators return the file with the **same keys** and translated values. In **Admin → Translations**:

1. Choose the target language.
2. Import the JSON file. Each English field is matched to its translation by key.
   - Unknown keys are ignored and counted.
   - A string whose placeholders differ from English (e.g. `%s` where English has `%d`) is **rejected** and listed with its English source.
3. Review the table: filter by *Missing* or *Placeholder issues*, search, and edit any string inline. Clearing a field reverts that string to English.

Translations are saved to `data/translations/<locale>.json` and appear on the site immediately. Locales are configured in `src/i18n/config.ts`; Arabic renders right-to-left.

`i18n/samples/es.json` is a partial Spanish file for trying the importer. It deliberately includes 2 unknown keys and 1 placeholder mismatch. The valid 88 strings are already imported, so `/es` shows Spanish with English fallback for everything else.

## Content locations

| What | Where |
| --- | --- |
| Educational and cultural value section | `src/app/(site)/[locale]/page.tsx` (`#value`); copy under `value.*` in `src/i18n/en.ts` |
| Marketing playbook (12 key factors + metrics) | `/admin/marketing`; copy under `admin.mk.*` |
| Programs | Admin → Programs (seeded from `data/seed/courses.json`) |
| Photos (with credits) and video | `src/content/media.ts` |

### Key factors for marketing the program (summary)

The full playbook is in the admin panel; this is a summary:

1. Speak to two audiences: excitement for kids, outcomes and safety for parents, plus schools as a third audience.
2. Lead with learning outcomes, not gadgets.
3. Make safety and trust visible: qualifications, ratios, insurance, local flying rules.
4. Show, don't tell: student projects and video, with guardian media consent.
5. Lower the first step: free trials, open houses, library demos.
6. Partner with schools, libraries, makerspaces and STEM nonprofits.
7. Use social proof and referral rewards.
8. Local search: "drone classes for kids near me".
9. Time campaigns to the school calendar and summer-camp windows.
10. Transparent pricing, sibling discounts, visible scholarships.
11. Multilingual outreach, using the translation tooling above.
12. Market responsibly: address parents, collect data only from adults, follow COPPA and GDPR.

## Photos and video

Every image on the site is a **real, freely licensed drone photograph from [Wikimedia Commons](https://commons.wikimedia.org/)**, **stored in the project** under `public/photos/` and served by the site itself. They are temporary until the program has its own photos. The list, with each photo's author and license from its Commons page, is in **`src/content/media.ts`**. Licenses are CC0, CC BY 2.0/4.0, CC BY-SA 3.0/4.0 and the Unsplash License.

```bash
npm run photos:download            # fetch any missing photos into public/photos/
npm run photos:download -- --force # re-download all of them
```

- The script requests Wikimedia's standard thumbnail sizes (1920 px for the hero, 1280 px otherwise) one at a time and backs off if rate-limited. It also writes `public/photos/CREDITS.md`.
- If a file is missing from `public/photos/`, that photo falls back to loading from Wikimedia, so the page never shows a broken image.
- CC BY and BY-SA require attribution. Each photo shows a small credit linking to its Commons page, and the footer has a full **Photo credits** list with license links. Keep these while the photos are in use.
- These photos appear in the **media library** as built-in items, next to anything staff upload. Which ones the site uses is set in the admin panel (see below), not in code.
- The video is still a placeholder: MDN's CC0 sample clip, not drone footage, with a drone photo as its poster.

To switch to your own photos, upload them in **Admin → Media library** and pick them in **Admin → Site images** or on a program.

## Admin panel

### Media library and site images (WordPress-style)

- **Admin → Media library** (`/admin/media`): drag photos anywhere onto the page, or click **Select files**. Several files upload at once, each with its own progress bar.
  - JPEG, PNG, WebP or GIF, up to 10 MB each.
  - Each upload is auto-rotated, resized to at most 2400 px and re-encoded with `sharp`, which also **removes EXIF/GPS location data** from phone photos.
  - Click an image to open its **attachment details**: preview, size, a full-size link, title, **alt text**, optional credit (author, license, source link) and where the image is **used**.
  - Quick buttons: **Set as hero background**, **Set as video cover**, **Add to gallery**.
  - An image that is in use can't be deleted; the details panel lists where it is used.
- **Admin → Site images** (`/admin/site-images`) shows what the public site currently uses:
  - **Hero background**: a live preview with the headline. Click the preview (or use the arrow keys) to set the **focal point**, which stays visible on phones and wide screens. A slider sets the **overlay darkness** so the headline stays readable.
  - **Video cover image.**
  - **Gallery**: drag rows to reorder them (or use ↑/↓), remove with ×, and **Add images** from the library.
  - **Change image** and **Add images** open a media picker. You can upload new files straight into it, just like WordPress's “Add Media”.
  - Changes go live when you click **Save site images**. The page warns you before you leave with unsaved changes.
- **Admin → Programs**: each program's image is chosen with the same picker, and the programs list shows thumbnails.
- Credits: an image with a credit shows it on the public site, and the footer's **Photo credits** list covers every credited image in use.
- Storage: uploads are saved in `DATA_DIR/uploads/` and served from `/media/<file>`. Media details and site image settings are JSON files in `DATA_DIR/store/`.

- **Auth**: a single shared password, with an HMAC-signed, httpOnly session cookie that lasts 8 hours (`src/lib/auth.ts`). Replace it with SSO or Auth.js if you need per-user accounts.
- **Enquiries**: the public form posts to `/api/enroll`, which validates on both client and server and uses a honeypot field against spam. The form only collects guardian contact details.
- **Storage**: `src/lib/store.ts` and `src/lib/media-store.ts` write JSON files and uploads under `DATA_DIR`, so they need no external services. `DATA_DIR` defaults to `data/`; set it to a persistent volume in production. Runtime data (`data/store/`, `data/uploads/`) is git-ignored.
  - On serverless hosts such as Vercel, the app falls back to `/tmp`, which is **temporary**: uploads and admin changes disappear when the instance is recycled. Vercel also caps a request body at about 4.5 MB, so larger photos can't be uploaded there.
  - For serverless or multi-instance hosting, back these functions with a database and object storage (e.g. S3 or Vercel Blob); the admin screens don't need to change.

## Project structure

```
src/
  app/(site)/[locale]/     public site (layout + home page)
  app/(admin)/admin/       admin: login, (panel)/{dashboard,courses,media,site-images,inquiries,translations,marketing}, en.json route, server actions
  app/api/enroll/          enquiry endpoint
  app/api/admin/media/     upload endpoint (admin only)
  app/media/[file]/        serves uploaded images
  components/              Photo, EnrollForm, admin/* (admin/media: library, dropzone, picker, site images editor)
  content/media.ts         built-in photo list with credits, default site images (+ placeholder video)
  i18n/                    format.ts, en.ts, translate.ts, export.ts, config.ts
  lib/                     store, media-store (uploads, site images, usage), site-media, auth, inquiry validation, i18n loaders
scripts/export-en.ts       en.json export + i18n audit
scripts/download-photos.ts download Commons photos into public/photos/
public/photos/             downloaded photos + CREDITS.md
i18n/en.json               generated English export
data/seed, data/translations
tests/                     node:test unit tests
```
