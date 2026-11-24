import { SlidersHorizontal } from 'lucide-react';
import type { CollectionApiModel } from '@app-types/models';
import { useSection } from '@hooks/useSection';
import { SECTION_ENTRY_LABELS } from '@utils/sectionUtils';
import DefaultCollectionField from './components/DefaultCollectionField';
import SectionLayoutFields from './components/SectionLayoutFields';

type Props = {
  collections: CollectionApiModel[];
};

const HEADING_ID = 'section-preferences-heading';

// The section's own preferences: where its new entries go (on the server) and how its lists open (on this device).
// Each section keeps its own, so changing one never changes another.
function SectionPreferences({ collections }: Props) {
  const section = useSection();
  const entryWord = SECTION_ENTRY_LABELS[section].toLowerCase();

  return (
    <section aria-labelledby={HEADING_ID} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="flex flex-col gap-1">
        <h2 id={HEADING_ID} className="flex items-center gap-2 text-lg font-semibold">
          <SlidersHorizontal className="size-5 text-muted-foreground" aria-hidden="true" />
          Preferences
        </h2>
        <p className="text-sm text-muted-foreground">
          Where new {entryWord} go, and how the lists open. Layouts are kept on this device.
        </p>
      </div>
      <DefaultCollectionField collections={collections} />
      <SectionLayoutFields />
    </section>
  );
}

export default SectionPreferences;
