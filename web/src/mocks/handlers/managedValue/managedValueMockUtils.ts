// The managed lists the API serves through one module (/makers, /scales, /platforms, /authors): each list's rows in
// the store, the entry column that uses it, and its words. A new list adds its entry here.
import { mockStore } from '@mocks/mockStore';
import type { MockManagedValueRow } from '@mocks/mockStore.type';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';

type MockManagedList = {
  path: string;
  entity: string;
  noun: string;
  rows: () => MockManagedValueRow[];
  setRows: (rows: MockManagedValueRow[]) => void;
  // The value each entry of the list's section points at (the details column), one per entry.
  usedIds: () => (number | null)[];
};

export const MOCK_MANAGED_LISTS: Record<ManagedValueApiLists, MockManagedList> = {
  [ManagedValueApiLists.MAKERS]: {
    path: 'makers',
    entity: 'Maker',
    noun: 'maker',
    rows: () => mockStore.makers,
    setRows: (rows) => {
      mockStore.makers = rows;
    },
    usedIds: () => mockStore.statues.map((statue) => statue.makerId),
  },
  [ManagedValueApiLists.SCALES]: {
    path: 'scales',
    entity: 'Scale',
    noun: 'scale',
    rows: () => mockStore.scales,
    setRows: (rows) => {
      mockStore.scales = rows;
    },
    usedIds: () => mockStore.statues.map((statue) => statue.scaleId),
  },
  [ManagedValueApiLists.PLATFORMS]: {
    path: 'platforms',
    entity: 'Platform',
    noun: 'platform',
    rows: () => mockStore.platforms,
    setRows: (rows) => {
      mockStore.platforms = rows;
    },
    usedIds: () => mockStore.mediaTitles.map((title) => title.platformId),
  },
  [ManagedValueApiLists.AUTHORS]: {
    path: 'authors',
    entity: 'Author',
    noun: 'author',
    rows: () => mockStore.authors,
    setRows: (rows) => {
      mockStore.authors = rows;
    },
    usedIds: () => mockStore.books.map((book) => book.authorId),
  },
};

export const MANAGED_LIST_KEYS = Object.values(ManagedValueApiLists);
