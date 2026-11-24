import { BadRequestError } from './httpErrors.ts';
import { SECTION_ENTRY_PLURALS, type Section } from './sections.ts';

// Every condition a copy can be in, across all sections. Matches the `ItemCondition` enum in prisma/schema.prisma;
// the repositories fail to compile if the two drift apart. Which ones a copy may take depends on its entry's
// section (`SECTION_CONDITIONS`), checked by `assertConditionInSection` on every write that sets one.
export const ITEM_CONDITIONS = [
  'MINT_IN_BOX',
  'BOX_DAMAGED',
  'OUT_OF_BOX',
  'NEW',
  'LIKE_NEW',
  'GOOD',
  'WORN',
  'SEALED',
  'SCRATCHED',
  'COMPLETE',
  'INCOMPLETE',
  'COMPLETE_IN_BOX',
  'LOOSE',
] as const;
export type ItemCondition = (typeof ITEM_CONDITIONS)[number];

// Each section's own conditions, best first: boxes for figures and statues, wear for books and discs, completeness
// for games and sets.
export const SECTION_CONDITIONS: Record<Section, readonly ItemCondition[]> = {
  FUNKO: ['MINT_IN_BOX', 'BOX_DAMAGED', 'OUT_OF_BOX'],
  STATUES: ['MINT_IN_BOX', 'BOX_DAMAGED', 'OUT_OF_BOX'],
  BOOKS: ['NEW', 'LIKE_NEW', 'GOOD', 'WORN'],
  MEDIA: ['SEALED', 'LIKE_NEW', 'GOOD', 'SCRATCHED'],
  GAMES: ['SEALED', 'COMPLETE_IN_BOX', 'LOOSE'],
  LEGO: ['SEALED', 'COMPLETE', 'INCOMPLETE'],
};

// How a message names each condition.
export const CONDITION_LABELS: Record<ItemCondition, string> = {
  MINT_IN_BOX: 'Mint in box',
  BOX_DAMAGED: 'Box damaged',
  OUT_OF_BOX: 'Out of box',
  NEW: 'New',
  LIKE_NEW: 'Like new',
  GOOD: 'Good',
  WORN: 'Worn',
  SEALED: 'Sealed',
  SCRATCHED: 'Scratched',
  COMPLETE: 'Complete',
  INCOMPLETE: 'Incomplete',
  COMPLETE_IN_BOX: 'Complete in box',
  LOOSE: 'Disc or cartridge only',
};

// A copy's condition is one of its entry's section's: 400 in words otherwise. No condition (absent or null) is fine.
export function assertConditionInSection(condition: ItemCondition | null | undefined, section: Section): void {
  if (!condition) return;

  const sectionConditions = SECTION_CONDITIONS[section];

  if (sectionConditions.includes(condition)) return;

  const labels = sectionConditions.map((sectionCondition) => CONDITION_LABELS[sectionCondition]).join(', ');

  throw new BadRequestError(`${SECTION_ENTRY_PLURALS[section]} take one of these conditions: ${labels}`);
}
