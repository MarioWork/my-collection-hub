import { ITEM_CONDITION_LABELS, ItemConditionUtil, SectionUtil } from '@app-types/utility';
import { SECTION_ENTRY_LABELS } from '@utils/sectionUtils';

// Each section's own conditions, best first: boxes for figures and statues, wear for books and discs, completeness
// for games and sets. Mirrors SECTION_CONDITIONS in api/src/lib/itemConditions.ts.
export const SECTION_ITEM_CONDITIONS: Record<SectionUtil, readonly ItemConditionUtil[]> = {
  [SectionUtil.FUNKO]: [ItemConditionUtil.MINT_IN_BOX, ItemConditionUtil.BOX_DAMAGED, ItemConditionUtil.OUT_OF_BOX],
  [SectionUtil.STATUES]: [ItemConditionUtil.MINT_IN_BOX, ItemConditionUtil.BOX_DAMAGED, ItemConditionUtil.OUT_OF_BOX],
  [SectionUtil.BOOKS]: [
    ItemConditionUtil.NEW,
    ItemConditionUtil.LIKE_NEW,
    ItemConditionUtil.GOOD,
    ItemConditionUtil.WORN,
  ],
  [SectionUtil.MEDIA]: [
    ItemConditionUtil.SEALED,
    ItemConditionUtil.LIKE_NEW,
    ItemConditionUtil.GOOD,
    ItemConditionUtil.SCRATCHED,
  ],
  [SectionUtil.GAMES]: [ItemConditionUtil.SEALED, ItemConditionUtil.COMPLETE_IN_BOX, ItemConditionUtil.LOOSE],
  [SectionUtil.LEGO]: [ItemConditionUtil.SEALED, ItemConditionUtil.COMPLETE, ItemConditionUtil.INCOMPLETE],
};

// One condition as a select shows it.
type ConditionOption = { value: ItemConditionUtil; label: string };

// The section's conditions as select options, in its order.
export function sectionConditionOptions(section: SectionUtil): ConditionOption[] {
  return SECTION_ITEM_CONDITIONS[section].map((condition) => ({
    value: condition,
    label: ITEM_CONDITION_LABELS[condition],
  }));
}

// The API's 400 for a condition of another section ("Books take one of these conditions: New, Like new, Good, Worn").
// Undefined when the condition fits, or there is none.
export function conditionRefusalMessage(
  condition: ItemConditionUtil | null | undefined,
  section: SectionUtil,
): string | undefined {
  if (!condition) return undefined;

  const sectionConditions = SECTION_ITEM_CONDITIONS[section];

  if (sectionConditions.includes(condition)) return undefined;

  const labels = sectionConditions.map((sectionCondition) => ITEM_CONDITION_LABELS[sectionCondition]).join(', ');

  return `${SECTION_ENTRY_LABELS[section]} take one of these conditions: ${labels}`;
}
