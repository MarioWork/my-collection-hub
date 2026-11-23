-- The Lego section (issue #64): the set details table. Every field is optional; only the entry's name is required.

-- CreateTable
CREATE TABLE "lego_details" (
    "entry_id" INTEGER NOT NULL,
    "set_number" TEXT,
    "piece_count" INTEGER,
    "year" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lego_details_pkey" PRIMARY KEY ("entry_id")
);

-- AddForeignKey
ALTER TABLE "lego_details" ADD CONSTRAINT "lego_details_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- By hand (Prisma cannot declare them): a set number is unique when present, a piece count is positive, and a year
-- sits between the first LEGO bricks and a far future (the api checks the same range: LEGO_YEAR_MIN, LEGO_YEAR_MAX in lego.type.ts).
CREATE UNIQUE INDEX "lego_details_set_number_uidx" ON "lego_details"("set_number") WHERE "set_number" IS NOT NULL;
ALTER TABLE "lego_details" ADD CONSTRAINT "lego_details_piece_count_chk" CHECK ("piece_count" IS NULL OR "piece_count" > 0);
ALTER TABLE "lego_details" ADD CONSTRAINT "lego_details_year_chk" CHECK ("year" IS NULL OR "year" BETWEEN 1949 AND 2100);
