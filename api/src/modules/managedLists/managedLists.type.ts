// What other modules may import from managedLists (node-ts-api §3): which lists exist. A managed list is a per-section
// list of names a section's entries pick from (a statue's maker and scale), edited on that section's Configurations
// page. Categories and series are managed lists too, but keep their own modules from before.
//
// Adding a list (authors, platforms...): its table in prisma/schema.prisma (section + name, unique per section, a
// Restrict foreign key from the details table), its name here, its words in MANAGED_LIST_WORDS
// (managedLists.service.ts), its table in MANAGED_LIST_TABLES (managedLists.repository.ts) and its path below.
export const MANAGED_LISTS = ['MAKERS', 'SCALES'] as const;
export type ManagedList = (typeof MANAGED_LISTS)[number];

// Where each list's routes live.
export const MANAGED_LIST_PATHS: Record<ManagedList, string> = {
  MAKERS: '/makers',
  SCALES: '/scales',
};
