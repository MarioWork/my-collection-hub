import { isRestrictViolation } from '../../lib/databaseErrors.ts';
import { ConflictError, NotFoundError } from '../../lib/httpErrors.ts';
import { SECTION_ENTRY_PLURALS, type Section } from '../../lib/sections.ts';
import { seriesRepository, type SeriesRow } from './series.repository.ts';
import type {
  CreateSeries,
  ListSeriesQuery,
  SeriesListResponse,
  SeriesResponse,
  UpdateSeries,
} from './series.schema.ts';

const ENTITY = 'Series';

function toResponse(row: SeriesRow): SeriesResponse {
  return {
    id: row.id,
    section: row.section,
    name: row.name,
    entryCount: row.entryCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getSeriesList(query: ListSeriesQuery): Promise<SeriesListResponse> {
  const { data, totalResultNumber } = await seriesRepository.list(query);

  return { data: data.map(toResponse), totalResultNumber, currentPage: query.page };
}

export async function getSeries(id: number): Promise<SeriesResponse> {
  const row = await seriesRepository.findById(id);

  if (!row) throw new NotFoundError(ENTITY, id);

  return toResponse(row);
}

// A name already taken in that section fails the unique index, which the error handler answers as a 409.
export async function addSeries(data: CreateSeries): Promise<SeriesResponse> {
  const row = await seriesRepository.create(data);

  return toResponse(row);
}

export async function updateSeries(id: number, data: UpdateSeries): Promise<SeriesResponse> {
  const row = await seriesRepository.update(id, data);

  if (!row) throw new NotFoundError(ENTITY, id);

  return toResponse(row);
}

// A series any entry uses (a funko, a book) is refused by the database (`onDelete: Restrict`), answered here in words.
export async function deleteSeries(id: number): Promise<void> {
  const deleted = await deleteOrExplain(id);

  if (!deleted) throw new NotFoundError(ENTITY, id);
}

// "Funkos still use this series. Move them to another series first", in the series's own section's words.
function inUseMessage(section: Section): string {
  return `${SECTION_ENTRY_PLURALS[section]} still use this series. Move them to another series first`;
}

async function deleteOrExplain(id: number): Promise<{ id: number } | undefined> {
  const current = await seriesRepository.findById(id);

  if (!current) return undefined;

  try {
    return await seriesRepository.delete(id);
  } catch (error: unknown) {
    if (isRestrictViolation(error)) throw new ConflictError(inUseMessage(current.section));

    throw error;
  }
}

// For the section modules: whether an entry of that section may point at this series (it exists and is in that
// section).
export async function seriesExistsInSection(id: number, section: Section): Promise<boolean> {
  return seriesRepository.existsInSection(id, section);
}
