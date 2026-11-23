import { FUNKO_SECTION } from '../funkos/funkos.type.ts';
import { statsRepository } from './stats.repository.ts';
import type { StatsResponse } from './stats.schema.ts';

// Totals for the home page: the Funko collections, and the funkos (with their categories and images) in them.
export async function getStats(): Promise<StatsResponse> {
  const [counts, collections, byCategory] = await Promise.all([
    statsRepository.counts(FUNKO_SECTION),
    statsRepository.perCollection(FUNKO_SECTION),
    statsRepository.perCategory(),
  ]);

  return { ...counts, collections, byCategory };
}
