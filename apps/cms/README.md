# Startup Growth Magazine CMS

Payload CMS 3 (Next.js) with Supabase Postgres and Storage. Setup, environment variables and go-live steps
are in the [main README](../../README.md); security is described in [SECURITY.md](SECURITY.md).

- Content types: `src/collections`, `src/globals`
- Data for the website: `src/site/endpoints.ts` (`/api/site/*`, published content only)
- Forms: `src/forms` (Inbox, email notification, Mailchimp)
- After changing a content type: `pnpm generate`, then `pnpm --filter @startupgrowth/cms payload migrate:create <name>`
- Tests: `pnpm test`; `node tests/smoke.mjs` against a running CMS with an **empty** database

| Role | Can do |
| --- | --- |
| Admin | Everything, including users |
| Editor | All content and website settings, Inbox |
| Publisher | Articles, news, media, funding programs, deadlines |
| Author | Own articles only |
| Automation | API key, saves drafts only |
