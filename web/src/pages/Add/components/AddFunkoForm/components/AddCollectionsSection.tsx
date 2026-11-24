import type { CollectionApiModel, CollectionId, NamedApiModel } from '@app-types/models';
import CollectionPicker from '@components/CollectionPicker';
import { PAGE_ICONS } from '@utils/navigationUtils';
import type { ItemFormHandle } from '../hooks/useItemForms';
import CollectionItemCard from './CollectionItemCard';
import FormSection from './FormSection';

type Props = {
  collections: CollectionApiModel[];
  tags: NamedApiModel[];
  collectionIds: CollectionId[];
  // The cards that are unfolded.
  openIds: CollectionId[];
  // The tags a new card starts with: the ones used last time.
  initialTagIds: number[];
  isSubmitting: boolean;
  onCollectionsChange: (collectionIds: CollectionId[]) => void;
  onToggle: (collectionId: CollectionId) => void;
  onOpen: (collectionId: CollectionId) => void;
  onRegister: (collectionId: CollectionId, handle: ItemFormHandle) => () => void;
  // Why the choice is refused ("Pick at least one collection"), once Save was pressed with none.
  errorMessage?: string;
};

const SECTION_ID = 'add-collections';

// Where the funko goes (at least one collection), and for each collection the details of that copy. One card per
// collection, stacked, in the collections' own order; removing a card is the same as unpicking the collection.
function AddCollectionsSection({
  collections,
  tags,
  collectionIds,
  openIds,
  initialTagIds,
  isSubmitting,
  onCollectionsChange,
  onToggle,
  onOpen,
  onRegister,
  errorMessage,
}: Props) {
  const chosen = collections.filter((collection) => collectionIds.includes(collection.id));

  const remove = (collectionId: CollectionId) =>
    onCollectionsChange(collectionIds.filter((candidate) => candidate !== collectionId));

  return (
    <FormSection
      id={SECTION_ID}
      icon={PAGE_ICONS.COLLECTIONS}
      title="Collections"
      description="Each collection gets its own copy: how many, condition, price, where it is."
    >
      <CollectionPicker
        id={`${SECTION_ID}-picker`}
        label="Add to collections"
        collections={collections}
        value={collectionIds}
        onChange={onCollectionsChange}
        errorMessage={errorMessage}
      />
      <div className="flex flex-col gap-3">
        {chosen.map((collection) => (
          <CollectionItemCard
            key={collection.id}
            collection={collection}
            tags={tags}
            initialTagIds={initialTagIds}
            isSubmitting={isSubmitting}
            isOpen={openIds.includes(collection.id)}
            onToggle={onToggle}
            onOpen={onOpen}
            onRegister={onRegister}
            onRemove={remove}
          />
        ))}
      </div>
    </FormSection>
  );
}

export default AddCollectionsSection;
