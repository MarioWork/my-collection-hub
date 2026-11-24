-- Every section's "Owned" and "Wishlist" are part of the app (ADR 0005): marked here, they can never be deleted,
-- whatever they are renamed to.
ALTER TABLE "collections" ADD COLUMN     "is_built_in" BOOLEAN NOT NULL DEFAULT false;

UPDATE "collections" SET "is_built_in" = true WHERE "name" IN ('Owned', 'Wishlist');
