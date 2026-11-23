import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import type { FastifyRequest } from 'fastify';
import { z } from 'zod';
import { ErrorResponseSchema } from '../../../lib/errorHandler.ts';
import {
  EntryImageListResponseSchema,
  EntryImageParamsSchema,
  EntryImagesParamsSchema,
  ImageFromUrlSchema,
  ReorderImagesSchema,
  RotateImageSchema,
} from './images.schema.ts';
import { EntryImageResponseSchema } from '../entries.type.ts';
import { addImageFromUrl, addImages, deleteImage, reorderImages, rotateImage } from './images.service.ts';

const TAGS = ['entry images'];
const FILE_FIELD = 'file';

// Drains every file part of the multipart body into memory. Multipart's own limits bound size and count.
async function readUploadedFiles(request: FastifyRequest): Promise<Buffer[]> {
  const buffers: Buffer[] = [];

  for await (const part of request.files()) {
    const isExpectedField = part.fieldname === FILE_FIELD;
    const buffer = await part.toBuffer();

    if (isExpectedField) buffers.push(buffer);
  }

  return buffers;
}

export const entryImagesRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    '/',
    {
      prefixTrailingSlash: 'no-slash',
      schema: {
        tags: TAGS,
        summary: 'Upload one or more photos (multipart, field "file")',
        consumes: ['multipart/form-data'],
        params: EntryImagesParamsSchema,
        response: {
          201: EntryImageListResponseSchema,
          400: ErrorResponseSchema,
          403: ErrorResponseSchema,
          404: ErrorResponseSchema,
          409: ErrorResponseSchema,
          413: ErrorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const buffers = await readUploadedFiles(request);
      const images = await addImages(request.params.entryId, buffers);

      return reply.code(201).send(images);
    },
  );

  app.post(
    '/from-url',
    {
      schema: {
        tags: TAGS,
        summary: 'Download an image from a public URL and store it',
        params: EntryImagesParamsSchema,
        body: ImageFromUrlSchema,
        response: {
          201: EntryImageResponseSchema,
          400: ErrorResponseSchema,
          403: ErrorResponseSchema,
          404: ErrorResponseSchema,
          409: ErrorResponseSchema,
          413: ErrorResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const image = await addImageFromUrl(request.params.entryId, request.body.url);

      return reply.code(201).send(image);
    },
  );

  app.patch(
    '/order',
    {
      schema: {
        tags: TAGS,
        summary: 'Reorder the images (first is the primary)',
        params: EntryImagesParamsSchema,
        body: ReorderImagesSchema,
        response: {
          200: EntryImageListResponseSchema,
          400: ErrorResponseSchema,
          403: ErrorResponseSchema,
          404: ErrorResponseSchema,
        },
      },
    },
    async (request) => reorderImages(request.params.entryId, request.body),
  );

  app.post(
    '/:imageId/rotate',
    {
      schema: {
        tags: TAGS,
        summary: 'Rotate an image clockwise; it gets new URLs',
        params: EntryImageParamsSchema,
        body: RotateImageSchema,
        response: {
          200: EntryImageResponseSchema,
          400: ErrorResponseSchema,
          403: ErrorResponseSchema,
          404: ErrorResponseSchema,
        },
      },
    },
    async (request) => rotateImage(request.params.entryId, request.params.imageId, request.body),
  );

  app.delete(
    '/:imageId',
    {
      schema: {
        tags: TAGS,
        summary: 'Delete an image',
        params: EntryImageParamsSchema,
        response: { 204: z.undefined(), 400: ErrorResponseSchema, 403: ErrorResponseSchema, 404: ErrorResponseSchema },
      },
    },
    async (request, reply) => {
      await deleteImage(request.params.entryId, request.params.imageId);

      return reply.code(204).send();
    },
  );
};
