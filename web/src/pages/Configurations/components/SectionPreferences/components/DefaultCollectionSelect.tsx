import type { CollectionApiModel, CollectionId } from '@app-types/models';
import DisabledReason from '@components/DisabledReason';
import { NativeSelect, NativeSelectOption } from '@components/ui/native-select';
import { DISABLED_REASONS, reasonWhen } from '@utils/disabledReasonUtils';

type Props = {
  id: string;
  descriptionId: string;
  collections: CollectionApiModel[];
  currentId: CollectionId | undefined;
  isBusy: boolean;
  onChange: (collectionId: string) => void;
};

// Every collection of the section, the default one picked. Off, with the reason, while a change is saving.
function DefaultCollectionSelect({ id, descriptionId, collections, currentId, isBusy, onChange }: Props) {
  const reason = reasonWhen(isBusy, DISABLED_REASONS.WORKING);

  return (
    <DisabledReason reason={reason} mode="wrapper" wrapperClassName="flex w-full">
      <NativeSelect
        id={id}
        aria-describedby={descriptionId}
        value={String(currentId ?? '')}
        onChange={(event) => onChange(event.target.value)}
        disabled={isBusy}
      >
        {collections.map((collection) => (
          <NativeSelectOption key={collection.id} value={String(collection.id)}>
            {collection.name}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </DisabledReason>
  );
}

export default DefaultCollectionSelect;
