import { SECTION_ITEM_CONDITIONS } from '@utils/itemConditionUtils';
import { entryRows, findEntryRow } from './mockEntries';
import { mockStore } from './mockStore';

// The API seed's rule, mirrored: an entry exists only while it has a copy in a collection of its own section.
it('gives every seeded entry, in every section, at least one copy in a collection of its section', () => {
  const entriesWithoutCopy = entryRows().filter((entry) => {
    const copies = mockStore.items.filter((item) => item.entryId === entry.id);
    const isEachInOwnSection = copies.every((item) =>
      mockStore.collections.some(
        (collection) => collection.id === item.collectionId && collection.section === entry.section,
      ),
    );

    return copies.length === 0 || !isEachInOwnSection;
  });

  expect(entriesWithoutCopy.map((entry) => entry.name)).toEqual([]);
});

// The API seed's other rule, mirrored: every copy's condition is one of its entry's section's.
it("gives every seeded copy a condition of its entry's section, or none", () => {
  const misfits = mockStore.items.filter((item) => {
    if (item.condition === null) return false;

    const entry = findEntryRow(item.entryId);
    const isSectionCondition = entry !== undefined && SECTION_ITEM_CONDITIONS[entry.section].includes(item.condition);

    return !isSectionCondition;
  });

  expect(misfits.map((item) => `${item.entryId} ${item.condition}`)).toEqual([]);
});
