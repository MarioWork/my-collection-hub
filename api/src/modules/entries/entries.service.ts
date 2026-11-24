// What other modules use for entries of any section: the image and collections a list embeds, summaries and
// section details for items and search, the section of an entry, deleting one, and the rule that an entry only exists
// while it has a copy (ADR 0005): a new entry's collections, and refusing to remove a last copy. A section module
// (funkos, statues...) and the collections module call these instead of repeating them.
import { getPrismaErrorCode, PRISMA_RECORD_NOT_FOUND } from '../../lib/databaseErrors.ts';
import { InternalError } from '../../lib/errors.ts';
import { BadRequestError, InCollectionsError, LastCopyError, NotFoundError } from '../../lib/httpErrors.ts';
import { sizeUrl, removeEntryFolder } from '../../lib/imageStorage.ts';
import { assertConditionInSection } from '../../lib/itemConditions.ts';
import { logger } from '../../lib/logger.ts';
import { SECTION_ENTRY_NOUNS, SECTION_ENTRY_PLURALS, SECTION_NAMES, type Section } from '../../lib/sections.ts';
import { assertTagsInSection } from '../tags/tags.service.ts';
import { getImages } from './images/images.service.ts';
import {
  entriesRepository,
  type EntryDetailsRow,
  type EntryNameRow,
  type EntrySummaryRow,
  type PrimaryImageRow,
} from './entries.repository.ts';
import type {
  DeleteEntryQuery,
  EntryExtras,
  EntryImageResponse,
  EntrySummary,
  NewEntryCopies,
  PrimaryImageSummary,
} from './entries.type.ts';
import { NO_ENTRY_EXTRAS } from './entries.type.ts';
import type { EntryDetails } from './entries.details.type.ts';

const log = logger.child({ module: 'entries' });

// How many entries a "would leave them with no copy" message names before "and N more".
const NAMED_LAST_COPIES_MAX = 3;

// The collection a refused last copy sits in, as the message names it.
type CopyCollection = { id: number; name: string; section: Section };

export function toPrimaryImage(row: PrimaryImageRow | undefined): PrimaryImageSummary | null {
  if (!row) return null;

  return {
    smallUrl: sizeUrl(row.entryId, row.fileKey, 'small'),
    mediumUrl: sizeUrl(row.entryId, row.fileKey, 'medium'),
    placeholder: row.placeholder,
    width: row.width,
    height: row.height,
  };
}

function toSummary(row: EntrySummaryRow, primaryImage: PrimaryImageRow | undefined): EntrySummary {
  return {
    id: row.id,
    section: row.section,
    name: row.name,
    category: row.category,
    primaryImage: toPrimaryImage(primaryImage),
  };
}

async function toSummaries(rows: EntrySummaryRow[]): Promise<EntrySummary[]> {
  const primaryImages = await entriesRepository.primaryImagesByEntryIds(rows.map((row) => row.id));

  return rows.map((row) => toSummary(row, primaryImages.get(row.id)));
}

// Each entry's first image and its collections: two queries for a whole page, not two per row.
export async function getEntryExtras(ids: number[]): Promise<Map<number, EntryExtras>> {
  const [primaryImages, collections] = await Promise.all([
    entriesRepository.primaryImagesByEntryIds(ids),
    entriesRepository.collectionsByEntryIds(ids),
  ]);

  return new Map(
    ids.map((id) => [
      id,
      { primaryImage: toPrimaryImage(primaryImages.get(id)), collections: collections.get(id) ?? [] },
    ]),
  );
}

export async function getEntryExtrasOf(id: number): Promise<EntryExtras> {
  const extras = await getEntryExtras([id]);

  return extras.get(id) ?? NO_ENTRY_EXTRAS;
}

// Summaries keyed by id, for collection items of any section.
export async function getEntrySummaries(ids: number[]): Promise<Map<number, EntrySummary>> {
  const rows = await entriesRepository.summariesByIds([...new Set(ids)]);
  const summaries = await toSummaries(rows);

  return new Map(summaries.map((summary) => [summary.id, summary]));
}

// Which details row holds each section's facts. A new section adds its row here.
const DETAILS_KEYS = {
  FUNKO: 'funkoDetails',
  STATUES: 'statueDetails',
  BOOKS: 'bookDetails',
  MEDIA: 'mediaDetails',
  GAMES: 'gameDetails',
  LEGO: 'legoDetails',
} as const satisfies Record<Section, keyof EntryDetailsRow>;

// An entry's own section's details, tagged with the section. Every entry has its section's details row; one without
// is broken data, not an entry to hide.
function toEntryDetails(row: EntryDetailsRow): EntryDetails {
  const details = row[DETAILS_KEYS[row.section]];

  if (!details) throw new InternalError(`Entry ${row.id} has no ${row.section} details row`);

  // TypeScript cannot tie the row read to the section it was read for; DETAILS_KEYS pairs them, and the response
  // schema checks the result again.
  return { section: row.section, ...details } as EntryDetails;
}

// Each entry's section details keyed by id, for a copy (collection items) or a search hit (suggest).
export async function getEntryDetails(ids: number[]): Promise<Map<number, EntryDetails>> {
  if (ids.length === 0) return new Map();

  const rows = await entriesRepository.detailsByIds([...new Set(ids)]);

  return new Map(rows.map((row) => [row.id, toEntryDetails(row)]));
}

// Every image of an entry, in order (its detail page lists them).
export async function getEntryImages(id: number): Promise<EntryImageResponse[]> {
  return getImages(id);
}

// The section an entry is in; NotFoundError (404) when there is no such entry.
export async function getEntrySection(id: number): Promise<Section> {
  const section = await entriesRepository.sectionOf(id);

  if (!section) throw new NotFoundError('Entry', id);

  return section;
}

// The collections it is in, quoted: "Owned", "Wishlist".
async function quotedCollectionNames(id: number): Promise<string[]> {
  const collections = await entriesRepository.collectionsByEntryIds([id]);

  return (collections.get(id) ?? []).map((collection) => `"${collection.name}"`);
}

async function assertInSection(id: number, section: Section): Promise<void> {
  const actual = await entriesRepository.sectionOf(id);

  if (actual !== section) throw new NotFoundError(SECTION_ENTRY_NOUNS[section], id);
}

// An entry in a collection stays unless `force` is set; then every item of it goes with it. Files go after the rows.
// The entry must be in `section` (the route it came through): 404 otherwise.
export async function deleteEntry(id: number, section: Section, { force }: DeleteEntryQuery): Promise<void> {
  const noun = SECTION_ENTRY_NOUNS[section];

  await assertInSection(id, section);

  const collectionNames = await quotedCollectionNames(id);
  const isInCollections = collectionNames.length > 0;

  if (isInCollections && !force) {
    throw new InCollectionsError(
      `The ${noun.toLowerCase()} is in ${collectionNames.join(', ')}. Send force=true to remove it from them and delete it`,
    );
  }

  const deleted = await entriesRepository.deleteWithItems(id, section);

  if (!deleted) throw new NotFoundError(noun, id);

  await removeEntryFolder(id);

  log.info({ entryId: id, section, force }, 'entry deleted');
}

// Every section's create: checks the new entry's collections and its copies' condition and tags, then runs `create`
// (the entry, its details and its first copies in one write). A collection or tag deleted between the two makes the write fail
// on its missing row; that answers the same 400 (or 404 for a tag) in words, not a bare "Record not found".
export async function addWithFirstCopies<Row>(
  newEntry: NewEntryCopies,
  section: Section,
  create: () => Promise<Row>,
): Promise<Row> {
  await assertNewEntryCopies(newEntry, section);

  try {
    return await create();
  } catch (error) {
    if (getPrismaErrorCode(error) === PRISMA_RECORD_NOT_FOUND) await assertNewEntryCopies(newEntry, section);

    throw error;
  }
}

async function assertNewEntryCopies({ collectionIds, copies }: NewEntryCopies, section: Section): Promise<void> {
  await assertNewEntryCollections(collectionIds, section);
  assertConditionInSection(copies?.condition, section);
  await assertTagsInSection(copies?.tagIds ?? [], section);
}

// A new entry's collections: every one must exist and be in the entry's section, or nothing is saved (400).
async function assertNewEntryCollections(collectionIds: number[], section: Section): Promise<void> {
  const sections = await entriesRepository.collectionSectionsByIds(collectionIds);
  const misfit = collectionIds.find((id) => sections.get(id) !== section);

  if (misfit !== undefined) {
    throw new BadRequestError(`Collection ${misfit} is not a collection of the ${SECTION_NAMES[section]} section`);
  }
}

// Removing the entry's item from that collection would leave it with no copy: 409 LAST_COPY, naming it.
export async function assertNotLastCopy(entryId: number, collectionId: number): Promise<void> {
  const [entry] = await entriesRepository.onlyCopiesIn(collectionId, [entryId]);

  if (!entry) return;

  const noun = SECTION_ENTRY_NOUNS[entry.section].toLowerCase();

  throw new LastCopyError(`This is the last copy of "${entry.name}". Delete the ${noun} instead`, [
    { id: entry.id, name: entry.name },
  ]);
}

// "1 funko", "2 funkos".
function entryCount(count: number, section: Section): string {
  const noun = count === 1 ? SECTION_ENTRY_NOUNS[section] : SECTION_ENTRY_PLURALS[section];

  return `${count} ${noun.toLowerCase()}`;
}

// "Groot", "Vecna", "Luffy" and 2 more.
function namedEntries(entries: EntryNameRow[]): string {
  const named = entries.slice(0, NAMED_LAST_COPIES_MAX).map((entry) => `"${entry.name}"`);
  const restCount = entries.length - named.length;

  if (restCount === 0) return named.join(', ');

  return `${named.join(', ')} and ${restCount} more`;
}

// The entries whose last copy is in that collection: deleting it with force deletes them too.
export async function getLastCopyEntryIds(collectionId: number): Promise<number[]> {
  const entries = await entriesRepository.onlyCopiesIn(collectionId);

  return entries.map((entry) => entry.id);
}

// Deleting the collection would leave some entries with no copy: 409 LAST_COPY naming them, with every id.
export async function assertNoLastCopiesIn(collection: CopyCollection): Promise<void> {
  const entries = await entriesRepository.onlyCopiesIn(collection.id);

  if (entries.length === 0) return;

  const count = entryCount(entries.length, collection.section);
  const names = namedEntries(entries);

  throw new LastCopyError(
    `Deleting "${collection.name}" would leave ${count} with no copy: ${names}. Send force=true to delete them, and their images, with the collection`,
    entries.map(({ id, name }) => ({ id, name })),
  );
}

// The image files of entries whose rows are already gone (a collection deleted with its last copies).
export async function deleteEntryFiles(ids: number[]): Promise<void> {
  for (const id of ids) await removeEntryFolder(id);
}
