import { env } from '../../../config/env.ts';
import { BadRequestError, ConflictError, NotFoundError } from '../../../lib/httpErrors.ts';
import {
  hashImage,
  processImage,
  readLargeFile,
  removeImageFiles,
  rotateBuffer,
  sizeUrl,
} from '../../../lib/imageStorage.ts';
import { logger } from '../../../lib/logger.ts';
import { fetchRemoteFile } from '../../../lib/remoteFetch.ts';
import { entryImagesRepository, type EntryImageRow } from './images.repository.ts';
import type { ReorderImages, RotateImage } from './images.schema.ts';
import type { EntryImageResponse } from '../entries.type.ts';

const ENTITY = 'Image';

const log = logger.child({ module: 'entryImages' });

export function toImageResponse(row: EntryImageRow): EntryImageResponse {
  return {
    id: row.id,
    url: sizeUrl(row.entryId, row.fileKey, 'large'),
    mediumUrl: sizeUrl(row.entryId, row.fileKey, 'medium'),
    smallUrl: sizeUrl(row.entryId, row.fileKey, 'small'),
    placeholder: row.placeholder,
    width: row.width,
    height: row.height,
    sizeBytes: row.sizeBytes,
    position: row.position,
    createdAt: row.createdAt.toISOString(),
  };
}

async function assertRoomFor(entryId: number, incoming: number): Promise<void> {
  const existing = await entryImagesRepository.countByEntry(entryId);
  const wouldExceed = existing + incoming > env.MAX_IMAGES_PER_FUNKO;

  if (wouldExceed) throw new BadRequestError(`An entry holds at most ${env.MAX_IMAGES_PER_FUNKO} images`);
}

async function assertNotDuplicate(entryId: number, contentHash: string): Promise<void> {
  const existing = await entryImagesRepository.findIdByHash(entryId, contentHash);

  if (existing) throw new ConflictError('This image is already on the entry', existing.id);
}

// The entry (of any section) must exist: 404 otherwise.
async function assertEntryExists(entryId: number): Promise<void> {
  const exists = await entryImagesRepository.entryExists(entryId);

  if (!exists) throw new NotFoundError('Entry', entryId);
}

async function storeOne(entryId: number, buffer: Buffer): Promise<EntryImageRow> {
  await assertNotDuplicate(entryId, hashImage(buffer));

  // Bytes that are not an image are refused here with a 400 (imageStorage throws BadRequestError).
  const stored = await processImage(entryId, buffer);
  const position = await entryImagesRepository.nextPosition(entryId);
  const row = await entryImagesRepository.create({ entryId, position, ...stored });

  log.info({ entryId, imageId: row.id, sizeBytes: row.sizeBytes }, 'image stored');

  return row;
}

export async function getImages(entryId: number): Promise<EntryImageResponse[]> {
  const rows = await entryImagesRepository.listByEntry(entryId);

  return rows.map(toImageResponse);
}

// Files are processed one at a time on purpose: it bounds memory and CPU on the home server.
export async function addImages(entryId: number, buffers: Buffer[]): Promise<EntryImageResponse[]> {
  if (buffers.length === 0) throw new BadRequestError('Send at least one file in the "file" field');

  await assertEntryExists(entryId);
  await assertRoomFor(entryId, buffers.length);

  const seenHashes = new Set<string>();
  const stored: EntryImageRow[] = [];

  for (const buffer of buffers) {
    const contentHash = hashImage(buffer);

    if (seenHashes.has(contentHash)) throw new ConflictError('The same image was sent twice in one request');

    seenHashes.add(contentHash);
    stored.push(await storeOne(entryId, buffer));
  }

  return stored.map(toImageResponse);
}

export async function addImageFromUrl(entryId: number, url: string): Promise<EntryImageResponse> {
  await assertEntryExists(entryId);
  await assertRoomFor(entryId, 1);

  const buffer = await fetchRemoteFile(url, env.MAX_IMAGE_BYTES);
  const row = await storeOne(entryId, buffer);

  return toImageResponse(row);
}

// The body must list every image of the entry exactly once; the first becomes the primary.
export async function reorderImages(entryId: number, { imageIds }: ReorderImages): Promise<EntryImageResponse[]> {
  await assertEntryExists(entryId);

  const current = await entryImagesRepository.listByEntry(entryId);
  const currentIds = new Set(current.map((image) => image.id));
  const requestedIds = new Set(imageIds);
  const isSameSet = currentIds.size === requestedIds.size && [...currentIds].every((id) => requestedIds.has(id));
  const hasDuplicates = requestedIds.size !== imageIds.length;

  if (!isSameSet || hasDuplicates) {
    throw new BadRequestError('imageIds must list every image of this entry exactly once');
  }

  await entryImagesRepository.setPositions(entryId, imageIds);

  return getImages(entryId);
}

// Rotating writes fresh files under a new key: size URLs are cached forever, so a changed image needs a new URL.
export async function rotateImage(
  entryId: number,
  imageId: number,
  { degrees }: RotateImage,
): Promise<EntryImageResponse> {
  await assertEntryExists(entryId);

  const image = await entryImagesRepository.findById(entryId, imageId);

  if (!image) throw new NotFoundError(ENTITY, imageId);

  const rotated = await rotateBuffer(await readLargeFile(entryId, image.fileKey), degrees);
  const stored = await processImage(entryId, rotated);
  const updated = await entryImagesRepository.replaceFile(imageId, stored);

  if (!updated) throw new NotFoundError(ENTITY, imageId);

  await removeImageFiles(entryId, image.fileKey);

  return toImageResponse(updated);
}

// Row first (the API stops serving it), files second (best effort).
export async function deleteImage(entryId: number, imageId: number): Promise<void> {
  await assertEntryExists(entryId);

  const deleted = await entryImagesRepository.delete(entryId, imageId);

  if (!deleted) throw new NotFoundError(ENTITY, imageId);

  await removeImageFiles(entryId, deleted.fileKey);
}
