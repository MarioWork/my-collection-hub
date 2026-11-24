-- Games becomes its own section, split out of Media (issue #128). Only the new enum values here: a value added to an
-- existing enum cannot be used in the transaction that adds it, and the next migration (`games`) writes rows with
-- them. Games sits after Media, in the app's section order.
ALTER TYPE "section" ADD VALUE 'GAMES' AFTER 'MEDIA';

-- A game's conditions (SECTION_CONDITIONS in src/lib/itemConditions.ts): SEALED already exists, these two are new.
ALTER TYPE "item_condition" ADD VALUE 'COMPLETE_IN_BOX';
ALTER TYPE "item_condition" ADD VALUE 'LOOSE';
