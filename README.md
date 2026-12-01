# startupgrowth.ca — new website (moving off WordPress)

This is the complete new Startup Growth Magazine website as a **static site**: plain HTML, CSS and
JavaScript. There is no WordPress, database, PHP or CMS. It can be hosted on Netlify, Vercel,
Cloudflare Pages, GitHub Pages or any web server.

**The ready-to-upload website is the `dist/` folder.** Everything else is what produced it.

## What's in the box

| Path | What it is |
|---|---|
| `dist/` | **The finished website.** Upload this folder. |
| `content/` | All articles, pages, categories, tags and authors copied from the WordPress site (JSON), plus the 3 new articles written for the relaunch (`content/new-articles/`). |
| `public/wp-content/uploads/` | Every image used by an article or page, downloaded from WordPress. Kept at the same paths. |
| `public/images/` | Social sharing image and graphics for the new articles. |
| `src/assets/` | `site.css` (all styling), `site.js` (menu, search, newsletter), `tools.js` (founder tools), self-hosted fonts. |
| `scripts/import-wordpress.mjs` | Copies everything out of WordPress through its public API. |
| `scripts/build.mjs` | Builds `dist/` from `content/` + `src/` + `public/`. |
| `site.config.json` | Site name, menu sections, newsletter form, social links, homepage rows, deadline banner. |

Requires **Node.js 18 or newer**. No `npm install` needed: the scripts have no dependencies.

## Pages the site contains

- Homepage, **every article at its old address** (e.g. `/where-canada-stands-in-ai-adoption/`), `/latest/` with pagination
- Section pages (`/section/funding/` etc.), and every old WordPress category, tag and author archive at the same addresses (`/category/…/`, `/tag/…/`, `/author/…/`)
- About, Contact, Podcast, Subscribe, Our authors, Editorial calendar (copied from WordPress), Privacy and Terms (placeholders)
- Founder tools: `/tools/`, `/tools/funding-finder/`, `/tools/deadlines/`, `/tools/calculators/`, `/tools/checkers/`, `/provinces/ontario/`
- `/search/` (runs in the browser), `404.html`, `sitemap.xml`, `feed.xml` (RSS), `robots.txt`
- Every page has its title, description, canonical URL, Open Graph/Twitter tags; articles also have NewsArticle structured data and keep their Yoast SEO titles and descriptions.

## Automatic build on GitHub

`.github/workflows/build-website.yml` runs on every push to the `static-site` branch (or manually from the
Actions tab). It copies all content from startupgrowth.ca, builds the site, and:

- publishes a **preview** (hidden from search engines) at https://skuddin0410.github.io/startupgrowth/website/
- attaches the **finished developer files with every image** as a zip: Actions tab → latest "Build website" run → *Artifacts* → `startupgrowth-website-developer-files`. Inside, `dist/` is the website to upload.

## Launch checklist

1. **Final content sync.** Just before switching, while WordPress is still live, re-run the import so nothing published in the meantime is lost:
   ```
   npm run import     # same as: node scripts/import-wordpress.mjs
   npm run build      # same as: node scripts/build.mjs
   ```
   The import downloads only images it doesn't already have. Check `content/image-report.txt` for any image that was missing on the old site.
2. **Fill in placeholders** in `site.config.json`: social links, digital-edition link, awards link, share-your-story form link. Search the whole project for `[` to find others (`[EDITOR NAME]`, `[DATE]`, `[LIMIT]`, `[AUTHOR BIO]`).
3. **Newsletter.** Paste the Mailchimp embedded-form `action` URL into `newsletter.formAction` and rebuild. Field names are already Mailchimp's (`EMAIL`); add a `FUNDING_ALERTS` merge field or group in Mailchimp, or remove that checkbox in `scripts/build.mjs`. Until then the form shows a friendly "coming soon" message.
4. **Forms copied from WordPress** (Contact, etc.) cannot work on a static site and were replaced with a visible note. Reconnect them with Netlify Forms, Formspree, Tally or a Mailchimp form.
5. **Privacy policy and terms**: replace the placeholder text in `/privacy/` and `/terms/` (needed for newsletter sign-ups).
6. **Review the pages copied from WordPress** (About, Contact, Editorial calendar). If they were built with Elementor, their layout may need tidying.
7. **Deploy** (below), then point the domain at the new host.
8. **After launch:** submit `https://startupgrowth.ca/sitemap.xml` in Google Search Console, and keep WordPress backed up (do not delete it) for at least a month.

## Deploying

The `dist/` folder includes `_redirects` and `_headers` (Netlify, Cloudflare Pages) and `vercel.json` (Vercel).
They send old WordPress-only addresses (`/feed/`, `/page/2/`, `/wp-admin/` …) to the right new pages.
Article, category, tag and author addresses are unchanged, so no redirects are needed for them.

- **Netlify:** drag `dist/` onto app.netlify.com/drop, or connect the repo: build command `npm run build`, publish directory `dist`. (`netlify.toml` is included.)
- **Vercel:** import the repo; build command `npm run build`, output directory `dist`. Or `cd dist && vercel --prod`.
- **Cloudflare Pages:** build command `npm run build`, output `dist`.
- **Any server (Apache/nginx/cPanel):** upload the contents of `dist/`. Configure `404.html` as the error page and recreate the redirects in `dist/_redirects` in the server config.

## Publishing new articles after the move

Articles live in `content/posts.json`. The simplest options, in order:

1. **Keep it simple:** add an entry to `content/posts.json` (copy an existing one: `title`, `slug`, `path`, `date`, `excerpt`, `author`, `categories`, `image`, `html`), put images in `public/`, run `npm run build`, deploy. With the repo connected to Netlify or Vercel, a git push publishes it.
2. **Give editors a CMS screen:** connect a git-based headless CMS (Decap CMS, TinaCMS) or a hosted one (Sanity, Contentful, Supabase) and have `scripts/build.mjs` read from it instead of `content/posts.json`. The templates don't change.

## Editing the look

- Colours and fonts: the variables at the top of `src/assets/site.css` (`--ink`, `--red`, `--paper` …).
- Menu sections and which WordPress categories feed each section: `sections` and `navSections` in `site.config.json`.
- Homepage rows: `homeRows`. Pin a story to the top: add its slug to `featured`.
- The deadline banner: `alert` (it disappears automatically after its `until` date at the next build).
- Founder-tool data (programs, deadlines, tax rates) is at the top of each section in `src/assets/tools.js`.
  These figures were checked on December 1, 2026. Re-check them monthly and after every federal or provincial budget.

## Notes

- Fonts (Plus Jakarta Sans, Inter) are self-hosted under SIL Open Font License; licences are in `src/assets/fonts/`.
- Embedded podcasts (Simplecast), YouTube and LinkedIn images inside articles still load from those services.
- The three new articles (`canada-growth-incentive-explained`, `sred-just-doubled`, `early-stage-money-is-drying-up`) are dated November 30, 2026. Set `"includeNewArticles": false` in `site.config.json` to leave them out.
- Budget 2026 measures (Canada Growth Incentive, SR&ED expansion) are proposals until legislated; the site labels them as such.
