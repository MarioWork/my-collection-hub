import { ItemConditionUtil, SectionUtil } from '@app-types/utility';
import { conditionRefusalMessage } from './itemConditionUtils';

describe('conditionRefusalMessage', () => {
  it("returns nothing when the condition is one of the section's, or there is none", () => {
    expect(conditionRefusalMessage(ItemConditionUtil.WORN, SectionUtil.BOOKS)).toBeUndefined();
    expect(conditionRefusalMessage(null, SectionUtil.LEGO)).toBeUndefined();
  });

  it("names the section's conditions, in its words, when the condition is another section's", () => {
    expect(conditionRefusalMessage(ItemConditionUtil.MINT_IN_BOX, SectionUtil.BOOKS)).toBe(
      'Books take one of these conditions: New, Like new, Good, Worn',
    );
    expect(conditionRefusalMessage(ItemConditionUtil.SEALED, SectionUtil.FUNKO)).toBe(
      'Funkos take one of these conditions: Mint in box, Box damaged, Out of box',
    );
  });
});
