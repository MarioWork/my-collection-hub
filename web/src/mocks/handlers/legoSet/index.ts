import addLegoSetHandler from './addLegoSet.mock.handler';
import deleteLegoSetHandler from './deleteLegoSet.mock.handler';
import getLegoSetHandler from './getLegoSet.mock.handler';
import listLegoSetsHandler from './listLegoSets.mock.handler';
import updateLegoSetHandler from './updateLegoSet.mock.handler';

export const legoSetMockHandlers = (baseUrl: string) => [
  ...listLegoSetsHandler(baseUrl),
  ...getLegoSetHandler(baseUrl),
  ...addLegoSetHandler(baseUrl),
  ...updateLegoSetHandler(baseUrl),
  ...deleteLegoSetHandler(baseUrl),
];
