-- Each section has its own conditions (issue #100): boxes for Funko and Statues, wear for Books and Media,
-- completeness for Lego. The enum holds them all; which ones a copy may take is checked by the api
-- (`SECTION_CONDITIONS` in src/lib/itemConditions.ts). PostgreSQL 12+ adds several values in one migration.
ALTER TYPE "item_condition" ADD VALUE 'NEW';
ALTER TYPE "item_condition" ADD VALUE 'LIKE_NEW';
ALTER TYPE "item_condition" ADD VALUE 'GOOD';
ALTER TYPE "item_condition" ADD VALUE 'WORN';
ALTER TYPE "item_condition" ADD VALUE 'SEALED';
ALTER TYPE "item_condition" ADD VALUE 'SCRATCHED';
ALTER TYPE "item_condition" ADD VALUE 'COMPLETE';
ALTER TYPE "item_condition" ADD VALUE 'INCOMPLETE';

-- A box condition no longer fits a book, a title or a set. The data is example data, so those copies simply lose
-- theirs (a new value cannot be written in the transaction that adds it) rather than keep one their section refuses.
UPDATE "collection_items" AS i
SET "condition" = NULL
FROM "entries" AS e
WHERE e."id" = i."entry_id"
  AND e."section" IN ('BOOKS', 'MEDIA', 'LEGO')
  AND i."condition" IS NOT NULL;
