import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * 1. Full-text search over title, summary and the article body (both the original HTML and
 *    the editor content), with a GIN index so site search stays fast.
 * 2. Row Level Security on every table in the public schema, with no policies: the database is only
 *    reached by the CMS server (as the owner role, which bypasses RLS), never by browsers through the
 *    Supabase API, so the anon/authenticated keys can read nothing.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE OR REPLACE FUNCTION sg_post_tsv(title text, excerpt text, legacy_html text, content jsonb)
   RETURNS tsvector LANGUAGE sql IMMUTABLE PARALLEL SAFE SET search_path = pg_catalog, public AS $$
     SELECT setweight(to_tsvector('english'::regconfig, coalesce(title, '')), 'A')
       || setweight(to_tsvector('english'::regconfig, coalesce(excerpt, '')), 'B')
       || setweight(to_tsvector('english'::regconfig, regexp_replace(coalesce(legacy_html, ''), '<[^>]+>|&[a-z#0-9]+;', ' ', 'gi')), 'D')
       || setweight(jsonb_to_tsvector('english'::regconfig, jsonb_path_query_array(coalesce(content, '{}'::jsonb), 'strict $.**.text'), '["string"]'), 'D')
   $$;
   CREATE INDEX IF NOT EXISTS "posts_search_tsv_idx" ON "posts" USING gin (sg_post_tsv("title"::text, "excerpt"::text, "legacy_html"::text, "content"));
   DO $$
   DECLARE t record;
   BEGIN
     FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
       EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
     END LOOP;
   END $$;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX IF EXISTS "posts_search_tsv_idx";
   DROP FUNCTION IF EXISTS sg_post_tsv(text, text, text, jsonb);`)
}
