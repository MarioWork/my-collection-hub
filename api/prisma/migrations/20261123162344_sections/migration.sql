-- Sections (docs/adr/0004-fixed-sections.md): collections, categories, series and tags each belong to one of the five
-- fixed sections. Every row that exists already is a Funko one. Names are unique per section, not app-wide, and each
-- section has its own default collection.

-- The "section" enum itself comes from 20261123120000_funkos_become_entries.

-- DropIndex
DROP INDEX "categories_name_uidx";

-- DropIndex
DROP INDEX "collections_name_uidx";

-- DropIndex
DROP INDEX "series_name_uidx";

-- DropIndex
DROP INDEX "tags_name_uidx";

-- AlterTable: the default fills the existing rows with FUNKO, then goes, so the app always names the section.
ALTER TABLE "categories" ADD COLUMN "section" "section" NOT NULL DEFAULT 'FUNKO';
ALTER TABLE "categories" ALTER COLUMN "section" DROP DEFAULT;

-- AlterTable
ALTER TABLE "collections" ADD COLUMN "section" "section" NOT NULL DEFAULT 'FUNKO';
ALTER TABLE "collections" ALTER COLUMN "section" DROP DEFAULT;

-- AlterTable
ALTER TABLE "series" ADD COLUMN "section" "section" NOT NULL DEFAULT 'FUNKO';
ALTER TABLE "series" ALTER COLUMN "section" DROP DEFAULT;

-- AlterTable
ALTER TABLE "tags" ADD COLUMN "section" "section" NOT NULL DEFAULT 'FUNKO';
ALTER TABLE "tags" ALTER COLUMN "section" DROP DEFAULT;

-- CreateIndex
CREATE UNIQUE INDEX "categories_section_name_uidx" ON "categories"("section", "name");

-- CreateIndex
CREATE UNIQUE INDEX "collections_section_name_uidx" ON "collections"("section", "name");

-- CreateIndex
CREATE UNIQUE INDEX "series_section_name_uidx" ON "series"("section", "name");

-- CreateIndex
CREATE UNIQUE INDEX "tags_section_name_uidx" ON "tags"("section", "name");


-- By hand (Prisma cannot declare it): one default collection per section, not one in the whole app.
DROP INDEX "collections_is_default_uidx";
CREATE UNIQUE INDEX "collections_section_is_default_uidx" ON "collections"("section") WHERE "is_default";

-- Reference data: every new section gets its own "Owned" (the default) and "Wishlist", like Funko got from the init
-- migration.
INSERT INTO "collections" ("section", "name", "notes", "is_default")
VALUES
  ('STATUES', 'Owned', 'Everything on the shelves and in the boxes', true),
  ('STATUES', 'Wishlist', 'Next buys', false),
  ('BOOKS', 'Owned', 'Everything on the shelves and in the boxes', true),
  ('BOOKS', 'Wishlist', 'Next buys', false),
  ('MEDIA', 'Owned', 'Everything on the shelves and in the boxes', true),
  ('MEDIA', 'Wishlist', 'Next buys', false),
  ('LEGO', 'Owned', 'Everything on the shelves and in the boxes', true),
  ('LEGO', 'Wishlist', 'Next buys', false);
