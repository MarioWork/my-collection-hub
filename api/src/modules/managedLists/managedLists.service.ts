import { isRestrictViolation } from '../../lib/databaseErrors.ts';
import { ConflictError, NotFoundError } from '../../lib/httpErrors.ts';
import { SECTION_ENTRY_PLURALS, type Section } from '../../lib/sections.ts';
import { MANAGED_LIST_TABLES, type ManagedValueRow } from './managedLists.repository.ts';
import type { ManagedList } from './managedLists.type.ts';
import type {
  CreateManagedValue,
  ListManagedValuesQuery,
  ManagedValueListResponse,
  ManagedValueResponse,
  UpdateManagedValue,
} from './managedLists.schema.ts';

type ListWords = { entity: string; noun: string };

// How messages name one value of each list.
const MANAGED_LIST_WORDS: Record<ManagedList, ListWords> = {
  MAKERS: { entity: 'Maker', noun: 'maker' },
  SCALES: { entity: 'Scale', noun: 'scale' },
  PLATFORMS: { entity: 'Platform', noun: 'platform' },
  AUTHORS: { entity: 'Author', noun: 'author' },
};

function toResponse(row: ManagedValueRow): ManagedValueResponse {
  return {
    id: row.id,
    section: row.section,
    name: row.name,
    entryCount: row.entryCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

async function findValue(list: ManagedList, id: number): Promise<ManagedValueRow> {
  const row = await MANAGED_LIST_TABLES[list].findById(id);

  if (!row) throw new NotFoundError(MANAGED_LIST_WORDS[list].entity, id);

  return row;
}

// "Statues still use this maker. Move them to another maker first"
function inUseMessage(list: ManagedList, section: Section): string {
  const { noun } = MANAGED_LIST_WORDS[list];

  return `${SECTION_ENTRY_PLURALS[section]} still use this ${noun}. Move them to another ${noun} first`;
}

export async function getManagedValues(
  list: ManagedList,
  query: ListManagedValuesQuery,
): Promise<ManagedValueListResponse> {
  const { data, totalResultNumber } = await MANAGED_LIST_TABLES[list].list(query);

  return { data: data.map(toResponse), totalResultNumber, currentPage: query.page };
}

export async function getManagedValue(list: ManagedList, id: number): Promise<ManagedValueResponse> {
  return toResponse(await findValue(list, id));
}

// A name already taken in that section fails the unique index, which the error handler answers as a 409.
export async function addManagedValue(list: ManagedList, data: CreateManagedValue): Promise<ManagedValueResponse> {
  return toResponse(await MANAGED_LIST_TABLES[list].create(data));
}

export async function updateManagedValue(
  list: ManagedList,
  id: number,
  data: UpdateManagedValue,
): Promise<ManagedValueResponse> {
  const row = await MANAGED_LIST_TABLES[list].update(id, data);

  if (!row) throw new NotFoundError(MANAGED_LIST_WORDS[list].entity, id);

  return toResponse(row);
}

// A value entries use is refused by the database (`onDelete: Restrict`), answered here in words.
export async function deleteManagedValue(list: ManagedList, id: number): Promise<void> {
  const { section } = await findValue(list, id);

  try {
    const deleted = await MANAGED_LIST_TABLES[list].delete(id);

    if (!deleted) throw new NotFoundError(MANAGED_LIST_WORDS[list].entity, id);
  } catch (error: unknown) {
    if (isRestrictViolation(error)) throw new ConflictError(inUseMessage(list, section));

    throw error;
  }
}

// For a section's entries: whether one may point at this value (it exists and is in that section).
export async function managedValueExistsInSection(list: ManagedList, id: number, section: Section): Promise<boolean> {
  return MANAGED_LIST_TABLES[list].existsInSection(id, section);
}
