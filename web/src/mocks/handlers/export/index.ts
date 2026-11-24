import getExportHandler from './getExport.mock.handler';
import getEntriesCsvHandler from './getEntriesCsv.mock.handler';
import getEntriesJsonHandler from './getEntriesJson.mock.handler';
import getEntriesSpreadsheetHandler from './getEntriesSpreadsheet.mock.handler';
import getImagesExportHandler from './getImagesExport.mock.handler';
import getListExportHandler from './getListExport.mock.handler';

export const exportMockHandlers = (baseUrl: string) => [
  ...getExportHandler(baseUrl),
  ...getEntriesCsvHandler(baseUrl),
  ...getEntriesJsonHandler(baseUrl),
  ...getEntriesSpreadsheetHandler(baseUrl),
  ...getListExportHandler(baseUrl),
  ...getImagesExportHandler(baseUrl),
];
