import type { Section } from '../../lib/sections.ts';
import { statsRepository } from './stats.repository.ts';
import type { StatsResponse } from './stats.schema.ts';

// Totals for one section's home (and its card on the global Home): its collections, and the entries (with their
// categories and images) in them.
export async function getStats(section: Section): Promise<StatsResponse> {
  const [counts, collections, byCategory] = await Promise.all([
    statsRepository.counts(section),
    statsRepository.perCollection(section),
    statsRepository.perCategory(section),
  ]);

  return { ...counts, collections, byCategory };
}
