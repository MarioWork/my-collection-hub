import type { FunkoApiModel } from '@app-types/models';
import { SectionUtil } from '@app-types/utility';
import { toFunkoModel } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { newestRecentAdds, RECENT_ADDS_COUNT } from './homeUtils';
import type { RecentAdd } from './types';

function recentAddOf(funko: FunkoApiModel, createdAt: string): RecentAdd {
  return { section: SectionUtil.FUNKO, id: funko.id, createdAt, funko: { ...funko, createdAt } };
}

const [firstFunkoRow] = mockStore.funkos;
const funko = toFunkoModel(firstFunkoRow);

it('puts every section’s newest together, newest first', () => {
  const older = recentAddOf({ ...funko, id: 1 }, '2026-01-01T00:00:00.000Z');
  const newest = recentAddOf({ ...funko, id: 2 }, '2026-03-01T00:00:00.000Z');
  const middle = recentAddOf({ ...funko, id: 3 }, '2026-02-01T00:00:00.000Z');

  expect(newestRecentAdds([[older, newest], [middle]]).map((recentAdd) => recentAdd.id)).toEqual([2, 3, 1]);
});

it('keeps only as many as the page shows', () => {
  const many = Array.from({ length: RECENT_ADDS_COUNT + 5 }, (_, index) =>
    recentAddOf({ ...funko, id: index + 1 }, `2026-01-${String(index + 1).padStart(2, '0')}T00:00:00.000Z`),
  );

  expect(newestRecentAdds([many])).toHaveLength(RECENT_ADDS_COUNT);
});
