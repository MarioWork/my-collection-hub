import addMediaTitleHandler from './addMediaTitle.mock.handler';
import deleteMediaTitleHandler from './deleteMediaTitle.mock.handler';
import getMediaTitleHandler from './getMediaTitle.mock.handler';
import listMediaTitlesHandler from './listMediaTitles.mock.handler';
import updateMediaTitleHandler from './updateMediaTitle.mock.handler';

export const mediaMockHandlers = (baseUrl: string) => [
  ...listMediaTitlesHandler(baseUrl),
  ...getMediaTitleHandler(baseUrl),
  ...addMediaTitleHandler(baseUrl),
  ...updateMediaTitleHandler(baseUrl),
  ...deleteMediaTitleHandler(baseUrl),
];
