import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "homepage_visible_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "patron_page_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "patron_page_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "patron_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"headline" varchar DEFAULT 'Become a Startup Growth Patron',
  	"intro" varchar DEFAULT 'Startup Growth Patrons help Canadian founders get seen. In return, we put your organization in front of the people building the country’s next companies.',
  	"program_title" varchar DEFAULT 'The Startup Growth Patrons program',
  	"program_text" varchar,
  	"media_kit_url" varchar,
  	"contact_name" varchar,
  	"contact_role" varchar,
  	"contact_email" varchar,
  	"contact_phone" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"note" varchar,
  	"url" varchar NOT NULL,
  	"logo_id" integer,
  	"logo_dark_id" integer
  );
  
  ALTER TABLE "posts" ADD COLUMN "guest_name" varchar;
  ALTER TABLE "posts" ADD COLUMN "guest_role" varchar;
  ALTER TABLE "posts" ADD COLUMN "host_name" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_guest_name" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_guest_role" varchar;
  ALTER TABLE "_posts_v" ADD COLUMN "version_host_name" varchar;
  ALTER TABLE "homepage" ADD COLUMN "visible_title" varchar DEFAULT 'Get visible with us';
  ALTER TABLE "homepage" ADD COLUMN "visible_text" varchar DEFAULT 'We put founders and patrons in front of Canada’s startup community, in the magazine, online and in person.';
  ALTER TABLE "site_settings" ADD COLUMN "guest_url" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "partners_title" varchar DEFAULT 'In partnership with';
  ALTER TABLE "homepage_visible_items" ADD CONSTRAINT "homepage_visible_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "patron_page_stats" ADD CONSTRAINT "patron_page_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."patron_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "patron_page_benefits" ADD CONSTRAINT "patron_page_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."patron_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_partners" ADD CONSTRAINT "site_settings_partners_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_partners" ADD CONSTRAINT "site_settings_partners_logo_dark_id_media_id_fk" FOREIGN KEY ("logo_dark_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_partners" ADD CONSTRAINT "site_settings_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "homepage_visible_items_order_idx" ON "homepage_visible_items" USING btree ("_order");
  CREATE INDEX "homepage_visible_items_parent_id_idx" ON "homepage_visible_items" USING btree ("_parent_id");
  CREATE INDEX "patron_page_stats_order_idx" ON "patron_page_stats" USING btree ("_order");
  CREATE INDEX "patron_page_stats_parent_id_idx" ON "patron_page_stats" USING btree ("_parent_id");
  CREATE INDEX "patron_page_benefits_order_idx" ON "patron_page_benefits" USING btree ("_order");
  CREATE INDEX "patron_page_benefits_parent_id_idx" ON "patron_page_benefits" USING btree ("_parent_id");
  CREATE INDEX "site_settings_partners_order_idx" ON "site_settings_partners" USING btree ("_order");
  CREATE INDEX "site_settings_partners_parent_id_idx" ON "site_settings_partners" USING btree ("_parent_id");
  CREATE INDEX "site_settings_partners_logo_idx" ON "site_settings_partners" USING btree ("logo_id");
  CREATE INDEX "site_settings_partners_logo_dark_idx" ON "site_settings_partners" USING btree ("logo_dark_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "homepage_visible_items" CASCADE;
  DROP TABLE "patron_page_stats" CASCADE;
  DROP TABLE "patron_page_benefits" CASCADE;
  DROP TABLE "patron_page" CASCADE;
  DROP TABLE "site_settings_partners" CASCADE;
  ALTER TABLE "posts" DROP COLUMN "guest_name";
  ALTER TABLE "posts" DROP COLUMN "guest_role";
  ALTER TABLE "posts" DROP COLUMN "host_name";
  ALTER TABLE "_posts_v" DROP COLUMN "version_guest_name";
  ALTER TABLE "_posts_v" DROP COLUMN "version_guest_role";
  ALTER TABLE "_posts_v" DROP COLUMN "version_host_name";
  ALTER TABLE "homepage" DROP COLUMN "visible_title";
  ALTER TABLE "homepage" DROP COLUMN "visible_text";
  ALTER TABLE "site_settings" DROP COLUMN "guest_url";
  ALTER TABLE "site_settings" DROP COLUMN "partners_title";`)
}
