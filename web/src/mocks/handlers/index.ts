import { authMockHandlers } from './auth';
import { categoryMockHandlers } from './category';
import { imageMockHandlers } from './image';
import { seriesMockHandlers } from './series';
import { collectionMockHandlers } from './collection';
import { collectionItemMockHandlers } from './collectionItem';
import { exportMockHandlers } from './export';
import { funkoMockHandlers } from './funko';
import { entryImageMockHandlers } from './entryImage';
import { statsMockHandlers } from './stats';
import { suggestMockHandlers } from './suggest';
import { tagMockHandlers } from './tag';
import { managedValueMockHandlers } from './managedValue';
import { statueMockHandlers } from './statue';
import { mediaMockHandlers } from './media';
import { gameMockHandlers } from './game';
import { bookMockHandlers } from './book';
import { legoSetMockHandlers } from './legoSet';

// Long enough to show loading states in local dev, short enough not to slow the tests.
const MOCK_DELAY = 200;

export const getHandlers = (baseUrl: string) => [
  // First: without a session, every other route answers 401, as the API does.
  ...authMockHandlers(baseUrl),
  ...categoryMockHandlers(baseUrl),
  ...seriesMockHandlers(baseUrl),
  ...tagMockHandlers(baseUrl),
  ...imageMockHandlers(baseUrl),
  ...funkoMockHandlers(baseUrl),
  ...statueMockHandlers(baseUrl),
  ...mediaMockHandlers(baseUrl),
  ...gameMockHandlers(baseUrl),
  ...bookMockHandlers(baseUrl),
  ...legoSetMockHandlers(baseUrl),
  ...managedValueMockHandlers(baseUrl),
  ...entryImageMockHandlers(baseUrl),
  ...collectionMockHandlers(baseUrl),
  ...collectionItemMockHandlers(baseUrl),
  ...suggestMockHandlers(baseUrl),
  ...statsMockHandlers(baseUrl),
  ...exportMockHandlers(baseUrl),
];

export { MOCK_DELAY };
