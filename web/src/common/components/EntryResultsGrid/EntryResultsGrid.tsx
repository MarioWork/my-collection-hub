import type { EntrySummaryApiModel } from '@app-types/models';
import { EntryGridDensityUtil, type CardDetailsUtil } from '@app-types/utility';
import EntryCard from '@components/EntryCard';
import EntryGrid from '@components/EntryGrid';
import { useEntryLayout } from '@hooks/useEntryLayout';
import { useSection } from '@hooks/useSection';

// What a list's card needs of an entry: its id for the key and the link, its name and its image.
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

// One page of a section's list as a grid of entry cards, large or small as the section's Configurations page says.
function EntryResultsGrid<Entry extends GridEntry>({ label, entries, pathOf, detailsOf }: Props<Entry>) {
  const section = useSection();
  const { density } = useEntryLayout(section);

  return (
    <EntryGrid label={label} density={density ?? EntryGridDensityUtil.COMFORTABLE}>
      {entries.map((entry) => (
        <li key={entry.id}>
          <EntryCard entry={entry} to={pathOf(entry)} details={detailsOf(entry)} />
        </li>
      ))}
    </EntryGrid>
  );
}

export default EntryResultsGrid;
