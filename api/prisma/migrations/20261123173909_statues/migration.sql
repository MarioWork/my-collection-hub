-- The Statues section (issue #61): the statue details table and its two managed lists, makers and scales, each per
-- section with names unique within it. An entry's category becomes optional, except for a funko.

-- AlterTable
ALTER TABLE "entries" ALTER COLUMN "category_id" DROP NOT NULL;

-- CreateTable
CREATE TABLE "makers" (
    "id" SERIAL NOT NULL,
    "section" "section" NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "makers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scales" (
    "id" SERIAL NOT NULL,
    "section" "section" NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "statue_details" (
    "entry_id" INTEGER NOT NULL,
    "maker_id" INTEGER,
    "scale_id" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "statue_details_pkey" PRIMARY KEY ("entry_id")
);

-- CreateIndex
CREATE INDEX "makers_created_at_idx" ON "makers"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "makers_section_name_uidx" ON "makers"("section", "name");

-- CreateIndex
CREATE INDEX "scales_created_at_idx" ON "scales"("created_at");

-- CreateIndex
CREATE UNIQUE INDEX "scales_section_name_uidx" ON "scales"("section", "name");

-- CreateIndex
CREATE INDEX "statue_details_maker_id_idx" ON "statue_details"("maker_id");

-- CreateIndex
CREATE INDEX "statue_details_scale_id_idx" ON "statue_details"("scale_id");

-- AddForeignKey
ALTER TABLE "statue_details" ADD CONSTRAINT "statue_details_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "entries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "statue_details" ADD CONSTRAINT "statue_details_maker_id_fkey" FOREIGN KEY ("maker_id") REFERENCES "makers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "statue_details" ADD CONSTRAINT "statue_details_scale_id_fkey" FOREIGN KEY ("scale_id") REFERENCES "scales"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- By hand (Prisma cannot declare it): a funko still always has a category; the other sections may leave it empty.
ALTER TABLE "entries" ADD CONSTRAINT "entries_funko_category_chk" CHECK ("section" <> 'FUNKO' OR "category_id" IS NOT NULL);
