-- The Games section (issue #128): the game details table (platform, format, year, all optional), platforms moved
-- over from Media, and the section's built-in "Owned" (the default) and "Wishlist". Media keeps films, series and
-- music: its game type, game formats and platform go. The data is example data: a Media title that was a game simply
-- loses its game type, format and platform rather than move (the seed has its games in the Games section).

-- CreateEnum
CREATE TYPE "game_format" AS ENUM ('DISC', 'CARTRIDGE', 'DIGITAL_CODE');

-- CreateTable
CREATE TABLE "game_details" (
    "entry_id" INTEGER NOT NULL,
    "platform_id" INTEGER,
    "format" "game_format",
    "year" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "game_details_pkey" PRIMARY KEY ("entry_id")
);

-- CreateIndex
CREATE INDEX "game_details_platform_id_idx" ON "game_details"("platform_id");

-- CreateIndex
CREATE INDEX "game_details_year_idx" ON "game_details"("year");

-- AddForeignKey
ALTER TABLE "game_details" ADD CONSTRAINT "game_details_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_details" ADD CONSTRAINT "game_details_platform_id_fkey" FOREIGN KEY ("platform_id") REFERENCES "platforms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- By hand (Prisma cannot declare it): a year is a plausible release year. Keep in step with GAME_YEAR_MIN and
-- GAME_YEAR_MAX in src/modules/games/games.type.ts.
ALTER TABLE "game_details" ADD CONSTRAINT "game_details_year_chk" CHECK ("year" BETWEEN 1870 AND 2100);

-- Media no longer has a platform; the platforms become the Games section's (names stay unique: Games had none).
ALTER TABLE "media_details" DROP CONSTRAINT "media_details_platform_id_fkey";

DROP INDEX "media_details_platform_id_idx";

ALTER TABLE "media_details" DROP COLUMN "platform_id";

UPDATE "platforms" SET "section" = 'GAMES';

-- Media's types and formats lose the game ones (an enum value cannot be dropped: each type is made again).
UPDATE "media_details" SET "type" = NULL WHERE "type" = 'GAME';

UPDATE "media_details" SET "format" = NULL WHERE "format" IN ('GAME_DISC', 'CARTRIDGE');

CREATE TYPE "media_format_new" AS ENUM ('DVD', 'BLU_RAY', 'UHD_4K', 'CD', 'VINYL');
ALTER TABLE "media_details" ALTER COLUMN "format" TYPE "media_format_new" USING ("format"::text::"media_format_new");
ALTER TYPE "media_format" RENAME TO "media_format_old";
ALTER TYPE "media_format_new" RENAME TO "media_format";
DROP TYPE "media_format_old";

CREATE TYPE "media_type_new" AS ENUM ('MOVIE', 'TV_SERIES', 'MUSIC');
ALTER TABLE "media_details" ALTER COLUMN "type" TYPE "media_type_new" USING ("type"::text::"media_type_new");
ALTER TYPE "media_type" RENAME TO "media_type_old";
ALTER TYPE "media_type_new" RENAME TO "media_type";
DROP TYPE "media_type_old";

-- Reference data: the Games section's "Owned" (the default) and "Wishlist", built in like every section's (ADR 0005).
INSERT INTO "collections" ("section", "name", "notes", "is_default", "is_built_in")
VALUES
  ('GAMES', 'Owned', 'Everything on the shelves and in the boxes', true, true),
  ('GAMES', 'Wishlist', 'Next buys', false, true);
