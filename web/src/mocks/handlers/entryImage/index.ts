import addEntryImagesHandler from './addEntryImages.mock.handler';
import updateEntryImagesHandler from './updateEntryImages.mock.handler';

export const entryImageMockHandlers = (baseUrl: string) => [
  ...addEntryImagesHandler(baseUrl),
  ...updateEntryImagesHandler(baseUrl),
];
