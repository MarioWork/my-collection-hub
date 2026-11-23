import type { EntrySummaryApiModel } from '@app-types/models';
import { EntryGridDensityUtil, type CardDetailsUtil } from '@app-types/utility';
import EntryCard from '@components/EntryCard';
import EntryGrid from '@components/EntryGrid';

// What a catalogue's card needs of an entry: its id for the key and the link, its name and its image.
type GridEntry = Pick<EntrySummaryApiModel, 'id' | 'name' | 'primaryImage'>;

type Props<Entry extends GridEntry> = {
  // The grid's accessible name: "Statues", "Sets".
  label: string;
  entries: Entry[];
  // The entry's own page.
  pathOf: (entry: Entry) => string;
  // The short facts under its name, from the section's card-details helper.
  detailsOf: (entry: Entry) => CardDetailsUtil;
};

// One page of a section's catalogue as a grid of entry cards.
function EntryResultsGrid<Entry extends GridEntry>({ label, entries, pathOf, detailsOf }: Props<Entry>) {
  return (
    <EntryGrid label={label} density={EntryGridDensityUtil.COMFORTABLE}>
      {entries.map((entry) => (
        <li key={entry.id}>
          <EntryCard entry={entry} to={pathOf(entry)} details={detailsOf(entry)} />
        </li>
      ))}
    </EntryGrid>
  );
}

export default EntryResultsGrid;
