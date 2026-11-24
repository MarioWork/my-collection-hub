import { ItemConditionUtil, SectionUtil } from '@app-types/utility';
import { ItemApiSearchFields } from '@services/collectionItemService/collectionItemService';
import { readItemListState } from './itemListUtils';

function stateWithCondition(condition: string, section: SectionUtil) {
  const searchParams = new URLSearchParams({
    [ItemApiSearchFields.CONDITION]: condition,
    [ItemApiSearchFields.NAME]: 'Dune',
  });

  return readItemListState(searchParams, section);
}

describe('readItemListState', () => {
  it("keeps the condition filter when the condition is one of the section's", () => {
    const state = stateWithCondition(ItemConditionUtil.WORN, SectionUtil.BOOKS);

    expect(state.fields).toMatchObject({
      [ItemApiSearchFields.CONDITION]: ItemConditionUtil.WORN,
      [ItemApiSearchFields.NAME]: 'Dune',
    });
  });

  it("drops the condition filter and keeps the others when the condition is another section's", () => {
    const state = stateWithCondition(ItemConditionUtil.MINT_IN_BOX, SectionUtil.BOOKS);

    expect(state.fields).not.toHaveProperty(ItemApiSearchFields.CONDITION);
    expect(state.fields).toMatchObject({ [ItemApiSearchFields.NAME]: 'Dune' });
  });
});
