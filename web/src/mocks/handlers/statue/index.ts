import addStatueHandler from './addStatue.mock.handler';
import deleteStatueHandler from './deleteStatue.mock.handler';
import getStatueHandler from './getStatue.mock.handler';
import listStatuesHandler from './listStatues.mock.handler';
import updateStatueHandler from './updateStatue.mock.handler';

export const statueMockHandlers = (baseUrl: string) => [
  ...listStatuesHandler(baseUrl),
  ...getStatueHandler(baseUrl),
  ...addStatueHandler(baseUrl),
  ...updateStatueHandler(baseUrl),
  ...deleteStatueHandler(baseUrl),
];
