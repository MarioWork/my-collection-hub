import type { JSONResponseUtil } from '@app-types/utility';
import { CONFLICT_STATUS } from '@utils/httpStatusUtils';

// The API's answer when a write would leave an entry with no copy: removing its last item, or deleting a collection
// that holds the only copy of some entries. An entry exists only while it has a copy in a collection.
export const LAST_COPY_ERROR_CODE = 'LAST_COPY';

// How many entries a LAST_COPY answer names (at least one: the API always names them).
export function lastCopyEntryCount(answer: JSONResponseUtil | undefined): number {
  const count = answer?.error?.entries?.length ?? answer?.error?.entryIds?.length ?? 0;

  return Math.max(count, 1);
}

// The entries a refused collection delete would strand, by name in the API's order ('"Groot", "Thanos"'), or
// undefined when the answer lists none.
export function lastCopyEntryNames(answer: JSONResponseUtil | undefined): string | undefined {
  const entries = answer?.error?.entries ?? [];

  if (entries.length === 0) return undefined;

  return entries.map((entry) => `"${entry.name}"`).join(', ');
}

// Whether a write was refused because it would remove an entry's last copy.
export function isLastCopyFailure(answer: JSONResponseUtil | undefined): boolean {
  const isFailure = answer?.success === false;
  const isConflict = answer?.error?.statusCode === CONFLICT_STATUS;

  return isFailure && isConflict && answer.error?.code === LAST_COPY_ERROR_CODE;
}
