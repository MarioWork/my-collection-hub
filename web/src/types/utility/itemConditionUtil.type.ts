// Every section's conditions together. Mirrors ITEM_CONDITIONS in api/src/lib/itemConditions.ts; which ones a copy
// may take is its entry's section's (SECTION_ITEM_CONDITIONS in @utils/itemConditionUtils).
export const ItemConditionUtil = {
  MINT_IN_BOX: 'MINT_IN_BOX',
  BOX_DAMAGED: 'BOX_DAMAGED',
  OUT_OF_BOX: 'OUT_OF_BOX',
  NEW: 'NEW',
  LIKE_NEW: 'LIKE_NEW',
  GOOD: 'GOOD',
  WORN: 'WORN',
  SEALED: 'SEALED',
  SCRATCHED: 'SCRATCHED',
  COMPLETE: 'COMPLETE',
  INCOMPLETE: 'INCOMPLETE',
  COMPLETE_IN_BOX: 'COMPLETE_IN_BOX',
  LOOSE: 'LOOSE',
} as const;
export type ItemConditionUtil = (typeof ItemConditionUtil)[keyof typeof ItemConditionUtil];

export const ITEM_CONDITION_LABELS: Record<ItemConditionUtil, string> = {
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
