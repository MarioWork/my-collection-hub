import { entryRows } from './mockEntries';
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
