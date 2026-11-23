// The managed lists the API serves through one module (/makers, /scales): each list's rows in the store, the statue
// column that uses it, and its words. A new list (authors, platforms) adds its entry here.
import { mockStore } from '@mocks/mockStore';
import type { MockManagedValueRow, MockStatueRow } from '@mocks/mockStore.type';
import { ManagedValueApiLists } from '@services/managedValueService/managedValueService';

type MockManagedList = {
  path: string;
  entity: string;
  noun: string;
  rows: () => MockManagedValueRow[];
  setRows: (rows: MockManagedValueRow[]) => void;
  // The statue column that points at a value of this list.
  usedBy: (statue: MockStatueRow) => number | null;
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
    usedBy: (statue) => statue.makerId,
  },
  [ManagedValueApiLists.SCALES]: {
    path: 'scales',
    entity: 'Scale',
    noun: 'scale',
    rows: () => mockStore.scales,
    setRows: (rows) => {
      mockStore.scales = rows;
    },
    usedBy: (statue) => statue.scaleId,
  },
};

export const MANAGED_LIST_KEYS = Object.values(ManagedValueApiLists);
