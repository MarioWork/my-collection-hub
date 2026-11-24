import type { FunkoApiModel } from '@app-types/models';
import { SectionUtil, type RecentEntryUtil } from '@app-types/utility';
import { RECENT_ENTRIES_COUNT } from '@api/recentEntries';
import { toFunkoModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { LIVE_SECTIONS } from '@utils/sectionUtils';
import { newestRecentEntries } from './homeUtils';

function recentEntryOf(funko: FunkoApiModel, createdAt: string): RecentEntryUtil {
  return { section: SectionUtil.FUNKO, id: funko.id, createdAt, item: { ...funko, createdAt } };
}

const [firstFunkoRow] = mockStore.funkos;
const funko = toFunkoModel(firstFunkoRow);

it('puts every section’s newest together, newest first', () => {
  const older = recentEntryOf({ ...funko, id: 1 }, '2026-01-01T00:00:00.000Z');
  const newest = recentEntryOf({ ...funko, id: 2 }, '2026-03-01T00:00:00.000Z');
  const middle = recentEntryOf({ ...funko, id: 3 }, '2026-02-01T00:00:00.000Z');

  expect(newestRecentEntries([[older, newest], [middle]], LIVE_SECTIONS).map((recentEntry) => recentEntry.id)).toEqual([
    2, 3, 1,
  ]);
});

it('keeps only as many as the page shows', () => {
  const many = Array.from({ length: RECENT_ENTRIES_COUNT + 5 }, (_, index) =>
    recentEntryOf({ ...funko, id: index + 1 }, `2026-01-${String(index + 1).padStart(2, '0')}T00:00:00.000Z`),
  );

  expect(newestRecentEntries([many], LIVE_SECTIONS)).toHaveLength(RECENT_ENTRIES_COUNT);
});

it('leaves out the sections hidden in Settings', () => {
  const funkoEntry = recentEntryOf({ ...funko, id: 1 }, '2026-01-01T00:00:00.000Z');

  expect(newestRecentEntries([[funkoEntry]], [SectionUtil.LEGO])).toEqual([]);
});
