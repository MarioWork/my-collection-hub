import type { Control } from 'react-hook-form';
import type { CollectionApiModel, CollectionId, NamedApiModel } from '@app-types/models';
import CollectionPicker from '@components/CollectionPicker';
import ItemFormFields, { type ItemFormValues } from '@components/ItemFormFields';
import { PAGE_ICONS } from '@utils/navigationUtils';
import FormSection from './FormSection';

type Props = {
  collections: CollectionApiModel[];
  tags: NamedApiModel[];
  collectionIds: CollectionId[];
  // The one copy-details form: every ticked collection gets a copy holding them.
  copyControl: Control<ItemFormValues>;
  onCollectionsChange: (collectionIds: CollectionId[]) => void;
  // Why the choice is refused ("Pick at least one collection"), once Save was pressed with none.
  errorMessage?: string;
};

const SECTION_ID = 'add-collections';
const COPY_ID_PREFIX = 'add-copy';

// Where the funko goes (at least one collection) and what its copies hold: one set of details (how many,
// condition, price, date, tags, notes) for every ticked collection, the same fields as editing an item later.
function AddCollectionsSection({
  collections,
  tags,
  collectionIds,
  copyControl,
  onCollectionsChange,
  errorMessage,
}: Props) {
  return (
    <FormSection
      id={SECTION_ID}
      icon={PAGE_ICONS.COLLECTIONS}
      title="Collections"
      description="Each collection gets a copy with these details: how many, condition, price, where it is."
    >
      <CollectionPicker
        id={`${SECTION_ID}-picker`}
        label="Add to collections"
        collections={collections}
        value={collectionIds}
        onChange={onCollectionsChange}
        errorMessage={errorMessage}
      />
      <ItemFormFields control={copyControl} tags={tags} idPrefix={COPY_ID_PREFIX} />
    </FormSection>
  );
}

export default AddCollectionsSection;
