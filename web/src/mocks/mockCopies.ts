// The rule behind every entry, as the API keeps it: an entry exists only while it has at least one copy (item) in a
// collection of its section. New entries name their first collections; a write that would take an entry's last copy
// away answers 409 LAST_COPY, naming the entries.
import { HttpResponse } from 'msw/http';
import {
  CreateCollectionItemSchema,
  type CreateCollectionItem,
} from '@services/collectionItemService/collectionItemService.type';
import type { SectionUtil } from '@app-types/utility';
import { CONFLICT_STATUS, BAD_REQUEST_STATUS } from '@utils/httpStatusUtils';
import { NEW_ENTRY_COLLECTIONS_MAX, NO_COLLECTION_MESSAGE } from '@utils/entryUtils';
import { conditionRefusalMessage } from '@utils/itemConditionUtils';
import { LAST_COPY_ERROR_CODE } from '@utils/lastCopyUtils';
import { DEFAULT_CURRENCY } from '@utils/moneyUtils';
import { SECTION_ENTRY_LABELS, SECTION_ENTRY_NOUNS, SECTION_LABELS } from '@utils/sectionUtils';
import { findEntryRow, removeEntry } from './mockEntries';
import { hasOnlyFields } from './mockEntryBodies';
import { badRequest, refuseTags, VALIDATION_ERROR_CODE, VALIDATION_MESSAGE } from './mockResponses';
import { mockStore } from './mockStore';
import type { MockCollectionRow, MockEntryRow, MockItemRow } from './mockStore.type';
import { nextId, nowIso } from './mockStoreUtils';

const COLLECTION_IDS_PATH = '/collectionIds';
// zod's own words when the field is missing altogether.
const MISSING_COLLECTION_IDS_MESSAGE = 'Invalid input: expected array, received undefined';
// How many entries a refused collection delete names before "and <k> more".
const NAMED_ENTRIES_MAX = 3;

// What a create body may carry for its first copies.
export type MockNewEntryBody = { collectionIds?: unknown; copies?: unknown };

// The facts every first copy starts with: `copies`, or a plain copy.
type CopyFacts = Partial<Omit<CreateCollectionItem, 'entryId'>>;

// The collections to file the new entry in, and what each copy holds.
type FirstCopies = { collectionIds: number[]; facts: CopyFacts };

type NewEntryCopies = { refusal: Response } | FirstCopies;

// The fields `copies` may carry: an item's, minus its entry (strict, like the API).
const COPY_FIELDS = [
  'quantity',
  'condition',
  'purchasePriceCents',
  'purchaseCurrency',
  'purchasedAt',
  'notes',
  'tagIds',
] as const;

// The item endpoints' rules for those fields, every one optional in `copies`.
const COPY_FACTS_SCHEMA = CreateCollectionItemSchema.omit(['entryId']).partial().strict();

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

// The 400 for a missing, empty or oversized `collectionIds`, worded like the API's schema check.
function collectionIdsValidationError(message: string): Response {
  return HttpResponse.json(
    {
      code: VALIDATION_ERROR_CODE,
      message: VALIDATION_MESSAGE,
      issues: [{ path: COLLECTION_IDS_PATH, message }],
    },
    { status: BAD_REQUEST_STATUS },
  );
}

// A create's `collectionIds` and optional `copies`, checked like the API: 1 to 50 positive ids (duplicates ignored),
// each a collection of the entry's section; `copies` with an item's fields only, its condition and tags of the
// section (the tags existing). Either the first copies to make, or the 400 / 404 to answer.
export function newEntryCopies(section: SectionUtil, value: unknown, copies: unknown): NewEntryCopies {
  if (value === undefined) return { refusal: collectionIdsValidationError(MISSING_COLLECTION_IDS_MESSAGE) };

  const isList = Array.isArray(value) && value.every(isPositiveInteger);

  if (!isList || value.length === 0 || value.length > NEW_ENTRY_COLLECTIONS_MAX) {
    return { refusal: collectionIdsValidationError(NO_COLLECTION_MESSAGE) };
  }

  const collectionIds = [...new Set(value)];
  const foreignId = collectionIds.find(
    (collectionId) =>
      !mockStore.collections.some((collection) => collection.id === collectionId && collection.section === section),
  );

  if (foreignId !== undefined) {
    return {
      refusal: badRequest(`Collection ${foreignId} is not a collection of the ${SECTION_LABELS[section]} section`),
    };
  }

  const facts = (copies ?? {}) as CopyFacts;
  const isEveryFieldKnown = hasOnlyFields(facts, COPY_FIELDS);

  if (!isEveryFieldKnown || !COPY_FACTS_SCHEMA.isValidSync(facts)) return { refusal: badRequest(VALIDATION_MESSAGE) };

  const conditionRefusal = conditionRefusalMessage(facts.condition, section);

  if (conditionRefusal) return { refusal: badRequest(conditionRefusal) };

  const refusedTags = refuseTags(facts.tagIds ?? [], section);

  if (refusedTags) return { refusal: refusedTags };

  return { collectionIds, facts };
}

// The API's 400 for an entry patch naming `collectionIds` or `copies`: copies change through collection items, never
// an entry patch (strict body). Undefined for a patch without them.
export function createOnlyFieldsRefusal(body: object): Response | undefined {
  const hasCreateOnlyField = 'collectionIds' in body || 'copies' in body;

  if (hasCreateOnlyField) return badRequest(VALIDATION_MESSAGE);

  return undefined;
}

// The new entry's first copies, one item per collection holding the create's copy facts (one plain copy without
// them), in the same write.
export function addFirstCopies(entryId: number, { collectionIds, facts }: FirstCopies): void {
  collectionIds.forEach((collectionId) => {
    const row: MockItemRow = {
      id: nextId(mockStore.items),
      collectionId,
      entryId,
      quantity: facts.quantity ?? 1,
      condition: facts.condition ?? null,
      purchasePriceCents: facts.purchasePriceCents ?? null,
      purchaseCurrency: facts.purchaseCurrency ?? DEFAULT_CURRENCY,
      purchasedAt: facts.purchasedAt ?? null,
      notes: facts.notes ?? null,
      tagIds: [...new Set(facts.tagIds ?? [])],
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    mockStore.items.push(row);
  });
}

function lastCopyConflict(message: string, entries: MockEntryRow[]): Response {
  return HttpResponse.json(
    {
      code: LAST_COPY_ERROR_CODE,
      message,
      entryIds: entries.map((entry) => entry.id),
      entries: entries.map(({ id, name }) => ({ id, name })),
    },
    { status: CONFLICT_STATUS },
  );
}

function copyCount(entryId: number): number {
  return mockStore.items.filter((item) => item.entryId === entryId).length;
}

// The 409 for removing an entry's only item; undefined while it has another copy.
export function lastCopyOfItemRefusal(item: MockItemRow): Response | undefined {
  const isLastCopy = copyCount(item.entryId) === 1;
  const entry = findEntryRow(item.entryId);

  if (!isLastCopy || !entry) return undefined;

  const message = `This is the last copy of "${entry.name}". Delete the ${SECTION_ENTRY_NOUNS[entry.section]} instead`;

  return lastCopyConflict(message, [entry]);
}

// The entries whose only copy is in this collection: deleting it would leave them with none.
export function entriesOnlyIn(collection: MockCollectionRow): MockEntryRow[] {
  const entryIds = mockStore.items.filter((item) => item.collectionId === collection.id).map((item) => item.entryId);

  return entryIds
    .filter((entryId) => copyCount(entryId) === 1)
    .map((entryId) => findEntryRow(entryId))
    .filter((entry): entry is MockEntryRow => entry !== undefined)
    .sort((first, second) => first.name.localeCompare(second.name));
}

// "1 funko", "2 funkos": the count with the section's word for its entries.
function entryCount(section: SectionUtil, count: number): string {
  const noun = count === 1 ? SECTION_ENTRY_NOUNS[section] : SECTION_ENTRY_LABELS[section].toLowerCase();

  return `${count} ${noun}`;
}

// The 409 for deleting a collection that holds the only copy of some entries (at most three named).
export function lastCopiesInCollectionRefusal(collection: MockCollectionRow, entries: MockEntryRow[]): Response {
  const named = entries.slice(0, NAMED_ENTRIES_MAX).map((entry) => `"${entry.name}"`);
  const more = entries.length - named.length;
  const names = more > 0 ? `${named.join(', ')} and ${more} more` : named.join(', ');
  const message =
    `Deleting "${collection.name}" would leave ${entryCount(collection.section, entries.length)} with no copy: ` +
    `${names}. Send force=true to delete them, and their images, with the collection`;

  return lastCopyConflict(message, entries);
}

// A forced collection delete takes those entries (their images too) with it.
export function removeEntries(entries: MockEntryRow[]): void {
  entries.forEach(removeEntry);
}
