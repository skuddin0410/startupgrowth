# Startup Growth Magazine: website + CMS

Same stack as CanadianSME, SME Awards, She & Success, Indigenous SME and Black Business.

| Folder | What it is | Will run at |
| --- | --- | --- |
| `apps/web` | Public website, Next.js 15. The approved design, same web addresses as WordPress | `startupgrowth.ca` |
| `apps/cms` | CMS, Payload 3 (login required) | `cms.startupgrowth.ca` |
| `packages/shared` | Data contracts between the two | |

Earlier versions: branch `static-site` (the static generator the design comes from) and branch `version-1-original` (the old GitHub Pages preview).
**Do not push to `static-site`**: its workflow writes a `website/` folder into `main`.

## What editors can change in the CMS

- **Articles** (with label, key points, sources, related articles), **Media**
- **Founder tools**: Funding programs, Founder deadlines, Tax rates & tool data (SR&ED limit, GST/HST rates, "checked by" line)
- **Homepage**: one banner with the latest issue, three top stories, podcast, founder tools, "Get visible", two interviews (topics live on /topics/)
- **Sections** (Funding, Startups, Founders…) and which categories belong to each
- **Province guides** (13), **About us**, **Our team**, **Contact**, **Podcast**, other text **Pages**
- **Menus** (main menu and footer), **Site settings** (deadline bar, newsletter texts, social links, pinned issue, story banner)
- **Inbox**, **Subscribers**, Categories, Tags, Authors, Users, Redirects, Activity log

Magazine covers and "Read latest issue" links follow the newest Startup Growth issue on read.canadiansme.ca.
The contact form is the team's Fillout form; the newsletter form saves to the CMS (and to Mailchimp once its key is set).

## Go live

1. **Supabase**: done on 24 Dec 2026. Project *Startup Growth*, ref `enwjqnqhyelhasttrfgt`, ca-central-1. Tables, all content and all 383 pictures are loaded.
   Still needed from the dashboard: Connect › Session pooler string (with the database password, ending in `?sslmode=no-verify`) → `DATABASE_URL`, and Storage › S3 Connection › new access key → `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
   `SUPABASE_URL=https://enwjqnqhyelhasttrfgt.supabase.co`, `S3_ENDPOINT=https://enwjqnqhyelhasttrfgt.storage.supabase.co/storage/v1/s3`.
   The *Load content* workflow (Actions) is only for filling a new, empty project.
2. **AWS Amplify**: two apps from this repo, monorepo roots `apps/cms` and `apps/web` (`amplify.yml`).
   - CMS: `DATABASE_URL`, `PAYLOAD_SECRET` (random, 32+), `NEXT_PUBLIC_SERVER_URL` (CMS address), `NEXT_PUBLIC_SITE_URL=https://startupgrowth.ca`, `WEBSITE_URL` and `CORS_ORIGINS` (website address), `SUPABASE_URL`, `S3_BUCKET=media`, `S3_ENDPOINT`, `S3_REGION=ca-central-1`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `FORMS_SECRET` (random, 32+). Optional: `SMTP_USER`, `SMTP_PASS`, `MAILCHIMP_API_KEY`, `MAILCHIMP_AUDIENCE_ID`, `CRON_SECRET`, `ANTHROPIC_API_KEY`.
   - Website: `CMS_URL`, `SITE_URL` (website address), `FORMS_SECRET` (same as the CMS), `SUPABASE_URL`, `SITE_NOINDEX=true` until go-live. Optional: `GA_ID`, `META_PIXEL_ID`, `GOOGLE_SITE_VERIFICATION`.
3. Open `<cms>/admin` at once and create the first account (it becomes Admin).
4. **Before the domain switch**: bring over WordPress articles published after 1 December 2026; add and publish the *Privacy policy* and *Terms of use* pages (they wait as drafts), then link them under Menus.
5. **DNS switch**: point the domain at the website app, set `SITE_URL=https://startupgrowth.ca` and `SITE_NOINDEX=false`, redeploy, submit `/sitemap.xml` in Search Console. Keep WordPress until then.

## Run it locally

```bash
pnpm install
cp apps/cms/.env.example apps/cms/.env   # DATABASE_URL (local Postgres), PAYLOAD_SECRET, FORMS_SECRET; empty S3_BUCKET
cp apps/web/.env.example apps/web/.env   # CMS_URL=http://localhost:3000, same FORMS_SECRET
pnpm migrate && pnpm seed
pnpm dev                                 # CMS :3000/admin · website :3001
```

`apps/web/src/templates` holds the page markup. Every value from the CMS must go through `esc()` or `href()` (see `src/lib/html.ts`).
