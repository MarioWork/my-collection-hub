import type { EntryDetailsApiModel } from './entryDetailsApiModel.type';
import type { EntrySummaryApiModel } from './entrySummaryApiModel.type';

// An entry search hit: its summary and its section's details, as a collection item carries its entry.
export type SuggestEntryApiModel = EntrySummaryApiModel & { details: EntryDetailsApiModel };
