import { isRestrictViolation } from '../../lib/databaseErrors.ts';
import { ConflictError, NotFoundError } from '../../lib/httpErrors.ts';
import type { Section } from '../../lib/sections.ts';
import { categoriesRepository, type CategoryRow } from './categories.repository.ts';
import type {
  CategoryListResponse,
  CategoryResponse,
  CreateCategory,
  ListCategoriesQuery,
  UpdateCategory,
} from './categories.schema.ts';

const ENTITY = 'Category';
const IN_USE_MESSAGE = 'Funkos still use this category. Move them to another category first';

function toResponse(row: CategoryRow): CategoryResponse {
  return {
    id: row.id,
    section: row.section,
    name: row.name,
    funkoCount: row.funkoCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getCategories(query: ListCategoriesQuery): Promise<CategoryListResponse> {
  const { data, totalResultNumber } = await categoriesRepository.list(query);

  return { data: data.map(toResponse), totalResultNumber, currentPage: query.page };
}

export async function getCategory(id: number): Promise<CategoryResponse> {
  const row = await categoriesRepository.findById(id);

  if (!row) throw new NotFoundError(ENTITY, id);

  return toResponse(row);
}

// A name already taken in that section fails the unique index, which the error handler answers as a 409.
export async function addCategory(data: CreateCategory): Promise<CategoryResponse> {
  const row = await categoriesRepository.create(data);

  return toResponse(row);
}

export async function updateCategory(id: number, data: UpdateCategory): Promise<CategoryResponse> {
  const row = await categoriesRepository.update(id, data);

  if (!row) throw new NotFoundError(ENTITY, id);

  return toResponse(row);
}

// Every funko has a category, so one that funkos use is refused by the database (`onDelete: Restrict`), answered here
// in words.
export async function deleteCategory(id: number): Promise<void> {
  const deleted = await deleteOrExplain(id);

  if (!deleted) throw new NotFoundError(ENTITY, id);
}

async function deleteOrExplain(id: number): Promise<{ id: number } | undefined> {
  try {
    return await categoriesRepository.delete(id);
  } catch (error: unknown) {
    if (isRestrictViolation(error)) throw new ConflictError(IN_USE_MESSAGE);

    throw error;
  }
}

// For funkos: whether an entry of that section may point at this category (it exists and is in that section).
export async function categoryExistsInSection(id: number, section: Section): Promise<boolean> {
  return categoriesRepository.existsInSection(id, section);
}
