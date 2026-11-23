-- Funkos become entries (issue #59): `entries` holds what every section has, `funko_details` what only a funko has.
-- Images and collection items point at entries. Every funko, image and item keeps its id, so the upload folders
-- (`uploads/funkos/<id>/`) and every link stay valid.

-- The fixed sections. Guarded, so it does not matter which section migration creates the type first.
DO $$
BEGIN
  CREATE TYPE "section" AS ENUM ('FUNKO', 'STATUES', 'BOOKS', 'MEDIA', 'LEGO');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END
$$;

-- CreateTable
CREATE TABLE "entries" (
    "id" SERIAL NOT NULL,
    "section" "section" NOT NULL,
    "name" TEXT NOT NULL,
    "category_id" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "funko_details" (
    "entry_id" INTEGER NOT NULL,
    "number" TEXT NOT NULL,
    "type" "funko_type" NOT NULL DEFAULT 'POP',
    "series_id" INTEGER NOT NULL,
    "is_chase" BOOLEAN NOT NULL DEFAULT false,
    "exclusive" TEXT NOT NULL DEFAULT '',
    "barcode" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "funko_details_pkey" PRIMARY KEY ("entry_id")
);

-- CreateTable
CREATE TABLE "entry_images" (
    "id" SERIAL NOT NULL,
    "entry_id" INTEGER NOT NULL,
    "file_key" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "content_hash" TEXT NOT NULL,
    "placeholder" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "entry_images_pkey" PRIMARY KEY ("id")
);

-- Move the data, ids included.
INSERT INTO "entries" ("id", "section", "name", "category_id", "created_at", "updated_at")
SELECT "id", 'FUNKO', "name", "category_id", "created_at", "updated_at" FROM "funkos";

INSERT INTO "funko_details" ("entry_id", "number", "type", "series_id", "is_chase", "exclusive", "barcode", "created_at", "updated_at")
SELECT "id", "number", "type", "series_id", "is_chase", "exclusive", "barcode", "created_at", "updated_at" FROM "funkos";

INSERT INTO "entry_images" ("id", "entry_id", "file_key", "width", "height", "size_bytes", "content_hash", "placeholder", "position", "created_at", "updated_at")
SELECT "id", "funko_id", "file_key", "width", "height", "size_bytes", "content_hash", "placeholder", "position", "created_at", "updated_at" FROM "funko_images";

-- New rows go on counting where the old tables stopped, so a deleted funko's id is never handed out again.
SELECT setval(pg_get_serial_sequence('entries', 'id'), (SELECT last_value FROM "funkos_id_seq"), (SELECT is_called FROM "funkos_id_seq"));
SELECT setval(pg_get_serial_sequence('entry_images', 'id'), (SELECT last_value FROM "funko_images_id_seq"), (SELECT is_called FROM "funko_images_id_seq"));

-- Collection items keep their rows; the funko column becomes the entry column.
ALTER TABLE "collection_items" DROP CONSTRAINT "collection_items_funko_id_fkey";
ALTER TABLE "collection_items" RENAME COLUMN "funko_id" TO "entry_id";
ALTER INDEX "collection_items_collection_id_funko_id_uidx" RENAME TO "collection_items_collection_id_entry_id_uidx";
ALTER INDEX "collection_items_funko_id_idx" RENAME TO "collection_items_entry_id_idx";

-- DropTable
DROP TABLE "funko_images";

-- DropTable
DROP TABLE "funkos";

-- CreateIndex
CREATE INDEX "entries_section_name_idx" ON "entries"("section", "name");

-- CreateIndex
CREATE INDEX "entries_category_id_idx" ON "entries"("category_id");

-- CreateIndex
CREATE INDEX "entries_created_at_idx" ON "entries"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "funko_details_barcode_uidx" ON "funko_details"("barcode");

-- CreateIndex
CREATE INDEX "funko_details_series_id_idx" ON "funko_details"("series_id");

-- CreateIndex
CREATE INDEX "funko_details_number_idx" ON "funko_details"("number");

-- CreateIndex
CREATE UNIQUE INDEX "entry_images_file_key_uidx" ON "entry_images"("file_key");

-- CreateIndex
CREATE INDEX "entry_images_entry_id_position_idx" ON "entry_images"("entry_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "entry_images_entry_id_content_hash_uidx" ON "entry_images"("entry_id", "content_hash");

-- AddForeignKey
ALTER TABLE "entries" ADD CONSTRAINT "entries_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "funko_details" ADD CONSTRAINT "funko_details_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "funko_details" ADD CONSTRAINT "funko_details_series_id_fkey" FOREIGN KEY ("series_id") REFERENCES "series"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "entry_images" ADD CONSTRAINT "entry_images_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_items" ADD CONSTRAINT "collection_items_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "entries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
