// What other modules use for entries of any section: the photo and collections a list embeds, summaries for items
// and search, the section of an entry, and deleting one. A section module (funkos, statues...) calls these instead of
// repeating them.
import { InCollectionsError, NotFoundError } from '../../lib/httpErrors.ts';
import { sizeUrl, removeFunkoFolder } from '../../lib/imageStorage.ts';
import { logger } from '../../lib/logger.ts';
import { SECTION_ENTRY_NOUNS, type Section } from '../../lib/sections.ts';
import { splitSearchWords } from '../../lib/entryFilters.ts';
import { getImages } from './images/images.service.ts';
import { entriesRepository, type EntrySummaryRow, type PrimaryImageRow } from './entries.repository.ts';
import type {
  DeleteEntryQuery,
  EntryExtras,
  EntryImageResponse,
  EntrySummary,
  PrimaryImageSummary,
} from './entries.type.ts';

const log = logger.child({ module: 'entries' });

const NO_EXTRAS: EntryExtras = { primaryImage: null, collections: [] };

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

// Each entry's first photo and its collections: two queries for a whole page, not two per row.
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

  return extras.get(id) ?? NO_EXTRAS;
}

// Summaries keyed by id, for collection items of any section.
export async function getEntrySummaries(ids: number[]): Promise<Map<number, EntrySummary>> {
  const rows = await entriesRepository.summariesByIds([...new Set(ids)]);
  const summaries = await toSummaries(rows);

  return new Map(summaries.map((summary) => [summary.id, summary]));
}

// Every photo of an entry, in order (its detail page lists them).
export async function getEntryImages(id: number): Promise<EntryImageResponse[]> {
  return getImages(id);
}

// The section an entry is in; NotFoundError (404) when there is no such entry.
export async function getEntrySection(id: number): Promise<Section> {
  const section = await entriesRepository.sectionOf(id);

  if (!section) throw new NotFoundError('Entry', id);

  return section;
}

// The global search's entries: every word in the name or the category, in the given sections, by name.
export async function searchEntries(sections: Section[], q: string, limit: number): Promise<EntrySummary[]> {
  const words = splitSearchWords(q);

  if (sections.length === 0 || words.length === 0) return [];

  return toSummaries(await entriesRepository.searchByName(sections, words, limit));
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

  await removeFunkoFolder(id);

  log.info({ entryId: id, section, force }, 'entry deleted');
}
