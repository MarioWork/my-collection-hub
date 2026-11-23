-- The Media section (issue #63): the media details table (type, format, platform, year, all optional) and its
-- managed list, platforms, per section with names unique within it.

-- CreateEnum
CREATE TYPE "media_type" AS ENUM ('MOVIE', 'TV_SERIES', 'GAME', 'MUSIC');

-- CreateEnum
CREATE TYPE "media_format" AS ENUM ('DVD', 'BLU_RAY', 'UHD_4K', 'CD', 'VINYL', 'GAME_DISC', 'CARTRIDGE');

-- CreateTable
CREATE TABLE "platforms" (
    "id" SERIAL NOT NULL,
    "section" "section" NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "platforms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_details" (
    "entry_id" INTEGER NOT NULL,
    "type" "media_type",
    "format" "media_format",
    "platform_id" INTEGER,
    "year" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_details_pkey" PRIMARY KEY ("entry_id")
);

-- CreateIndex
CREATE INDEX "platforms_created_at_idx" ON "platforms"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "platforms_section_name_uidx" ON "platforms"("section", "name");

-- CreateIndex
CREATE INDEX "media_details_platform_id_idx" ON "media_details"("platform_id");

-- CreateIndex
CREATE INDEX "media_details_year_idx" ON "media_details"("year");

-- AddForeignKey
ALTER TABLE "media_details" ADD CONSTRAINT "media_details_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "media_details" ADD CONSTRAINT "media_details_platform_id_fkey" FOREIGN KEY ("platform_id") REFERENCES "platforms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- By hand (Prisma cannot declare it): a year is a plausible release year. Keep in step with MEDIA_YEAR_MIN and
-- MEDIA_YEAR_MAX in src/modules/media/media.type.ts.
ALTER TABLE "media_details" ADD CONSTRAINT "media_details_year_chk" CHECK ("year" BETWEEN 1870 AND 2100);
