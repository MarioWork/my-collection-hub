-- The Books section (issue #62): the book details table and its managed list, authors (per section, names unique
-- within it). A book's series is a row of the per-section series table (section BOOKS).

-- CreateEnum
CREATE TYPE "book_format" AS ENUM ('HARDCOVER', 'PAPERBACK', 'COMIC', 'MANGA');

-- CreateTable
CREATE TABLE "authors" (
    "id" SERIAL NOT NULL,
    "section" "section" NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "authors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "book_details" (
    "entry_id" INTEGER NOT NULL,
    "author_id" INTEGER,
    "series_id" INTEGER,
    "isbn" TEXT,
    "format" "book_format",
    "volume_number" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "book_details_pkey" PRIMARY KEY ("entry_id")
);

-- CreateIndex
CREATE INDEX "authors_created_at_idx" ON "authors"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "authors_section_name_uidx" ON "authors"("section", "name");

-- CreateIndex
CREATE INDEX "book_details_author_id_idx" ON "book_details"("author_id");

-- CreateIndex
CREATE INDEX "book_details_series_id_idx" ON "book_details"("series_id");

-- AddForeignKey
ALTER TABLE "book_details" ADD CONSTRAINT "book_details_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "book_details" ADD CONSTRAINT "book_details_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "authors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "book_details" ADD CONSTRAINT "book_details_series_id_fkey" FOREIGN KEY ("series_id") REFERENCES "series"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- By hand (Prisma cannot declare them): an ISBN is unique when present, and a volume number is positive.
CREATE UNIQUE INDEX "book_details_isbn_uidx" ON "book_details"("isbn") WHERE "isbn" IS NOT NULL;
ALTER TABLE "book_details" ADD CONSTRAINT "book_details_volume_number_chk" CHECK ("volume_number" IS NULL OR "volume_number" > 0);
