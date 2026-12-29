import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

import { FEATURED, GUEST_URL, PARTNERS, PATRON_PROGRAM, PRIVACY_INTRO, privacyDraft, VISIBLE } from '../data/feedbackContent'

/**
 * Content changes from the website feedback of 29 December 2026, for a site that already has content.
 * On an empty database every statement matches nothing (`pnpm seed` adds the same content there). Texts that
 * an editor has already filled in are left alone.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Same protection as every other table: only the CMS can read them.
  for (const t of ['homepage_visible_items', 'patron_page', 'patron_page_stats', 'patron_page_benefits', 'site_settings_partners']) await db.execute(sql.raw(`ALTER TABLE "${t}" ENABLE ROW LEVEL SECURITY`))

  const one = async (q: ReturnType<typeof sql>) => ((await db.execute(q)).rows[0] as { id: number } | undefined)?.id
  const home = await one(sql`SELECT h.id FROM homepage h WHERE EXISTS (SELECT 1 FROM homepage_slides s WHERE s._parent_id = h.id) LIMIT 1`)
  if (!home) return
  const settings = await one(sql`SELECT id FROM site_settings LIMIT 1`)

  // Homepage: three stories with real people, unless editors have already picked some.
  if (!(await one(sql`SELECT id FROM homepage_rels WHERE parent_id = ${home} AND path = 'featured' LIMIT 1`)))
    for (const [i, slug] of FEATURED.entries()) await db.execute(sql`INSERT INTO homepage_rels ("order", parent_id, path, posts_id) SELECT ${i + 1}, ${home}, 'featured', id FROM posts WHERE slug = ${slug}`)
  for (const [i, [title, text]] of VISIBLE.entries()) await db.execute(sql`INSERT INTO homepage_visible_items (_order, _parent_id, id, title, text) VALUES (${i + 1}, ${home}, ${`fb29a${i}`.padEnd(24, '0')}, ${title}, ${text})`)

  if (settings) {
    await db.execute(sql`UPDATE site_settings SET guest_url = ${GUEST_URL} WHERE id = ${settings} AND guest_url IS NULL`)
    for (const [i, x] of PARTNERS.entries()) await db.execute(sql`INSERT INTO site_settings_partners (_order, _parent_id, id, name, note, url) VALUES (${i + 1}, ${settings}, ${`fb29b${i}`.padEnd(24, '0')}, ${x.name}, ${x.note}, ${x.url})`)
  }

  const patron = await one(sql`INSERT INTO patron_page (program_text, contact_email, updated_at, created_at) SELECT ${PATRON_PROGRAM}, 'info@startupgrowth.ca', now(), now() WHERE NOT EXISTS (SELECT 1 FROM patron_page) RETURNING id`)
  if (patron) for (const [i, [title, text]] of VISIBLE.entries()) await db.execute(sql`INSERT INTO patron_page_benefits (_order, _parent_id, id, title, text) VALUES (${i + 1}, ${patron}, ${`fb29c${i}`.padEnd(24, '0')}, ${title}, ${text})`)

  // Menus
  await db.execute(sql`UPDATE navigation_items SET href = '/podcast/' WHERE href = '/section/podcast/'`)
  await db.execute(sql`UPDATE navigation_footer_links SET label = 'Federal Funding Finder' WHERE href = '/tools/funding-finder/' AND label = 'Funding Finder'`)
  await db.execute(sql`UPDATE navigation_footer_links SET href = '/editorial-calendar/' WHERE href = '/editorial-calender/'`)
  await db.execute(sql`INSERT INTO navigation_footer_links (_order, _parent_id, id, label, href)
    SELECT (SELECT max(_order) + 1 FROM navigation_footer_links x WHERE x._parent_id = l._parent_id), l._parent_id, ${'fb29d'.padEnd(24, '0')}, 'Become a Patron', '/become-a-patron/'
    FROM navigation_footer_links l WHERE l.href = '/about-us/' AND NOT EXISTS (SELECT 1 FROM navigation_footer_links WHERE href = '/become-a-patron/') LIMIT 1`)

  // Correct spelling in the web address; the website sends the old address to the new one.
  await db.execute(sql`UPDATE pages SET slug = 'editorial-calendar' WHERE slug = 'editorial-calender'`)
  await db.execute(sql`UPDATE _pages_v SET version_slug = 'editorial-calendar' WHERE version_slug = 'editorial-calender'`)

  // FOOD FORWARD Summit: the category "Innovation" put it under AI & Tech.
  const food = 'food-forward-summit-2026-builds-a-national-agenda-for-a-stronger-canadian-food-system'
  await db.execute(sql`DELETE FROM posts_rels r USING posts p, categories c WHERE r.parent_id = p.id AND r.categories_id = c.id AND r.path = 'categories' AND p.slug = ${food} AND c.slug = 'innovation'`)
  await db.execute(sql`DELETE FROM _posts_v_rels r USING _posts_v v, categories c WHERE r.parent_id = v.id AND r.categories_id = c.id AND r.path = 'version.categories' AND v.version_slug = ${food} AND v.latest AND c.slug = 'innovation'`)

  // Privacy policy: a text to approve. It stays an unpublished draft.
  const draft = JSON.stringify(privacyDraft)
  await db.execute(sql`UPDATE pages SET content = ${draft}::jsonb, intro = ${PRIVACY_INTRO} WHERE slug = 'privacy' AND _status = 'draft' AND content IS NULL`)
  await db.execute(sql`UPDATE _pages_v SET version_content = ${draft}::jsonb, version_intro = ${PRIVACY_INTRO} WHERE version_slug = 'privacy' AND latest AND version__status = 'draft' AND version_content IS NULL`)
}

/** The content stays: going back only needs the older website code. */
export async function down({}: MigrateDownArgs): Promise<void> {}
