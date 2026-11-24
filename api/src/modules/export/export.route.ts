import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { z } from 'zod';
import { ErrorResponseSchema } from '../../lib/errorHandler.ts';
import {
  EXPORT_LIST_KINDS,
  ExportEntriesQuerySchema,
  ExportListQuerySchema,
  ExportResponseSchema,
  EntriesExportResponseSchema,
  ImagesExportResponseSchema,
  ListExportResponseSchema,
  type ExportListKind,
} from './export.schema.ts';
import {
  getExport,
  getEntriesCsv,
  getEntriesJson,
  getEntriesSpreadsheet,
  getImagesCsv,
  getImagesJson,
  getImagesSpreadsheet,
  getItemsCsv,
  getListCsv,
  getListJson,
  getListSpreadsheet,
} from './export.service.ts';

const TAGS = ['export'];
const LIST_NOUNS: Record<ExportListKind, string> = {
  categories: 'category',
  series: 'series',
  makers: 'maker',
  scales: 'scale',
  platforms: 'platform',
  authors: 'author',
  collections: 'collection',
  tags: 'tag',
};
const SpreadsheetFileSchema = z.instanceof(Buffer).meta({ type: 'string', format: 'binary' });
const JSON_FILE_NAME = 'my-collection-hub.json';
const CSV_FILE_NAME = 'my-collection-hub-items.csv';
const CSV_CONTENT_TYPE = 'text/csv; charset=utf-8';
const XLSX_CONTENT_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

function attachment(fileName: string): string {
  return `attachment; filename="${fileName}"`;
}

export const exportRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary:
          'Everything as one JSON download: a block per section with its lists, entries, collections, tags and items',
        response: { 200: ExportResponseSchema },
      },
    },
    async (_request, reply) => {
      const data = await getExport();

      return reply.header('content-disposition', attachment(JSON_FILE_NAME)).send(data);
    },
  );

  app.get(
    '/items.csv',
    {
      schema: {
        tags: TAGS,
        summary: 'One CSV line per item of every section, with a section column',
        produces: [CSV_CONTENT_TYPE],
        response: { 200: z.string() },
      },
    },
    async (_request, reply) => {
      const csv = await getItemsCsv();

      return reply.type(CSV_CONTENT_TYPE).header('content-disposition', attachment(CSV_FILE_NAME)).send(csv);
    },
  );

  app.get(
    '/entries.csv',
    {
      schema: {
        tags: TAGS,
        summary:
          'One section’s entries as CSV: all, or those of one category, series, maker, scale, platform, author, collection or tag, or one entry',
        querystring: ExportEntriesQuerySchema,
        produces: [CSV_CONTENT_TYPE],
        response: { 200: z.string(), 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      const { fileName, content } = await getEntriesCsv(request.query);

      return reply.type(CSV_CONTENT_TYPE).header('content-disposition', attachment(fileName)).send(content);
    },
  );

  app.get(
    '/entries.json',
    {
      schema: {
        tags: TAGS,
        summary: 'The same entries as JSON, one object per entry with its items inside',
        querystring: ExportEntriesQuerySchema,
        response: { 200: EntriesExportResponseSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      const { fileName, content } = await getEntriesJson(request.query);

      return reply.header('content-disposition', attachment(fileName)).send(content);
    },
  );

  // Binary: a Buffer goes out as-is (Fastify never serialises one); the schema documents it as a file.
  app.get(
    '/entries.xlsx',
    {
      schema: {
        tags: TAGS,
        summary: 'The same entries as an .xlsx spreadsheet (Excel, Numbers, Google Sheets)',
        querystring: ExportEntriesQuerySchema,
        produces: [XLSX_CONTENT_TYPE],
        response: { 200: SpreadsheetFileSchema, 400: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      const { fileName, content } = await getEntriesSpreadsheet(request.query);

      return reply.type(XLSX_CONTENT_TYPE).header('content-disposition', attachment(fileName)).send(content);
    },
  );

  // Whole lists: /export/categories.xlsx, /export/tags.json?section=BOOKS&includeEntries=true, ... One route per list and format.
  for (const kind of EXPORT_LIST_KINDS) {
    app.get(
      `/${kind}.csv`,
      {
        schema: {
          tags: TAGS,
          summary: `Every ${LIST_NOUNS[kind]} of one section as CSV (or, with includeEntries, their entries)`,
          querystring: ExportListQuerySchema,
          produces: [CSV_CONTENT_TYPE],
          response: { 200: z.string(), 400: ErrorResponseSchema },
        },
      },
      async (request, reply) => {
        const { fileName, content } = await getListCsv(kind, request.query);

        return reply.type(CSV_CONTENT_TYPE).header('content-disposition', attachment(fileName)).send(content);
      },
    );

    app.get(
      `/${kind}.json`,
      {
        schema: {
          tags: TAGS,
          summary: `Every ${LIST_NOUNS[kind]} of one section as JSON, each with its entries when includeEntries is set`,
          querystring: ExportListQuerySchema,
          response: { 200: ListExportResponseSchema, 400: ErrorResponseSchema },
        },
      },
      async (request, reply) => {
        const { fileName, content } = await getListJson(kind, request.query);

        return reply.header('content-disposition', attachment(fileName)).send(content);
      },
    );

    app.get(
      `/${kind}.xlsx`,
      {
        schema: {
          tags: TAGS,
          summary: `Every ${LIST_NOUNS[kind]} of one section as a spreadsheet, each folded over its entries when includeEntries is set`,
          querystring: ExportListQuerySchema,
          produces: [XLSX_CONTENT_TYPE],
          response: { 200: SpreadsheetFileSchema, 400: ErrorResponseSchema },
        },
      },
      async (request, reply) => {
        const { fileName, content } = await getListSpreadsheet(kind, request.query);

        return reply.type(XLSX_CONTENT_TYPE).header('content-disposition', attachment(fileName)).send(content);
      },
    );
  }

  // Every stored image: what it is and links to it, never the files.
  app.get(
    '/images.csv',
    {
      schema: {
        tags: TAGS,
        summary: 'Every stored image as CSV: its entry, file, size and links',
        produces: [CSV_CONTENT_TYPE],
        response: { 200: z.string() },
      },
    },
    async (_request, reply) => {
      const { fileName, content } = await getImagesCsv();

      return reply.type(CSV_CONTENT_TYPE).header('content-disposition', attachment(fileName)).send(content);
    },
  );

  app.get(
    '/images.json',
    {
      schema: {
        tags: TAGS,
        summary: 'Every stored image as JSON: its entry, file, size and links',
        response: { 200: ImagesExportResponseSchema },
      },
    },
    async (_request, reply) => {
      const { fileName, content } = await getImagesJson();

      return reply.header('content-disposition', attachment(fileName)).send(content);
    },
  );

  app.get(
    '/images.xlsx',
    {
      schema: {
        tags: TAGS,
        summary: 'Every stored image as a spreadsheet: its entry, file, size and links',
        produces: [XLSX_CONTENT_TYPE],
        response: { 200: SpreadsheetFileSchema },
      },
    },
    async (_request, reply) => {
      const { fileName, content } = await getImagesSpreadsheet();

      return reply.type(XLSX_CONTENT_TYPE).header('content-disposition', attachment(fileName)).send(content);
    },
  );
};
