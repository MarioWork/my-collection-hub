/*
  Warnings:

  - You are about to drop the column `barcode` on the `funko_details` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "funko_details_barcode_uidx";

-- AlterTable
ALTER TABLE "funko_details" DROP COLUMN "barcode";
