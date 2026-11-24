import type { ComponentProps, ReactNode } from 'react';
import type { CollectionItemApiModel } from '@app-types/models';
import EntryGallery from '@components/EntryGallery';
import EntryMemberships from '@components/EntryMemberships';

type GalleryEntry = ComponentProps<typeof EntryGallery>['entry'];

type Props = {
  entry: GalleryEntry;
  items: CollectionItemApiModel[];
  // Removing the entry's last copy from its collections tile: the page asks to delete it instead.
  onLastCopy: () => void;
  // The section's summary tile: name, actions and facts.
  summary: ReactNode;
};

// The body of every section's entry page: images left, the summary and its collections right, from the `@3xl`
// container width; stacked on phones.
function EntryDetailColumns({ entry, items, summary, onLastCopy }: Props) {
  return (
    <div className="grid items-start gap-6 @3xl:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
      <EntryGallery entry={entry} />
      {/* Beside the gallery, this column ends at the screen's bottom (less the top bar, back link and padding), so a
          long Collections list scrolls in its tile rather than the page. */}
      <div className="flex flex-col gap-4 @3xl:max-h-[calc(100dvh-9rem)]">
        {summary}
        <EntryMemberships items={items} onLastCopy={onLastCopy} />
      </div>
    </div>
  );
}

export default EntryDetailColumns;
