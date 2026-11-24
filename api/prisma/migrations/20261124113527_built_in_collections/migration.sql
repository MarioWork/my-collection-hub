-- Every section's "Owned" and "Wishlist" are part of the app (ADR 0005): marked here, they can never be deleted,
-- whatever they are renamed to.
ALTER TABLE "collections" ADD COLUMN     "is_built_in" BOOLEAN NOT NULL DEFAULT false;

-- Exactly the rows the earlier migrations inserted, not whatever is called Owned or Wishlist now (either may have been
-- renamed, and a user collection may have taken a free name). Each section's pair came from one INSERT (init for
-- Funko, sections for the rest), so both rows share a created_at (CURRENT_TIMESTAMP is fixed within a statement), and
-- nothing in that section is older: the section's earliest created_at picks them. A pair member deleted before this
-- migration simply is not there to mark.
UPDATE "collections" AS c
SET "is_built_in" = true
WHERE c."created_at" = (SELECT min(o."created_at") FROM "collections" AS o WHERE o."section" = c."section");
