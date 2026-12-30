import { useState } from 'react';
import { useFetcher } from 'react-router';
import type { EntryImageApiModel, EntryImageId, EntryId } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import ImagePicker from '@components/ImagePicker';
import Lightbox from '@components/Lightbox';
import type { usePendingImages } from '@hooks/usePendingImages';
import { useSectionPaths } from '@hooks/useSectionPaths';
import { createFormData } from '@utils/formDataUtils';
import EditableImageThumbnail from './components/EditableImageThumbnail';
import type { MoveDirection } from './types';

// Any section's entry with its images (a funko, a statue).
type ImageManagedEntry = { id: EntryId; name: string; images: EntryImageApiModel[] };

type Props = {
  entry: ImageManagedEntry;
  // The newly picked images, held by the page: its Save sends them.
  pendingImages: ReturnType<typeof usePendingImages>;
  isSaving: boolean;
};

// The images while editing: each one's ⋯ menu (main image, order, rotate, delete), which applies right
// away (order changes go through one PATCH), and the picker for new ones, which are added on Save.
function EntryImageManager({ entry, pendingImages, isSaving }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const orderFetcher = useFetcher<JSONResponseUtil>();
  const { entries } = useSectionPaths();
  const { images } = entry;
  const imagesPath = entries.images(String(entry.id));

  const submitOrder = (imageIds: EntryImageId[]) =>
    void orderFetcher.submit(createFormData({ imageIds }), { method: HttpVerbsUtil.PATCH, action: imagesPath });

  const move = (index: number, direction: MoveDirection) => {
    const ids = images.map((image) => image.id);
    const [moved] = ids.splice(index, 1);

    if (moved === undefined) return;

    ids.splice(index + direction, 0, moved);
    submitOrder(ids);
  };

  const makePrimary = (index: number) => {
    const ids = images.map((image) => image.id);
    const [chosen] = ids.splice(index, 1);

    if (chosen !== undefined) submitOrder([chosen, ...ids]);
  };

  return (
    <div className="flex flex-col gap-3">
      {images.length > 0 ? (
        <ul className="-m-1 flex gap-2 overflow-x-auto p-1" aria-label="Images">
          {images.map((image, index) => (
            <EditableImageThumbnail
              key={image.id}
              image={image}
              index={index}
              count={images.length}
              entryId={entry.id}
              isPrimary={index === 0}
              onOpen={() => setOpenIndex(index)}
              onMove={(direction) => move(index, direction)}
              onMakePrimary={() => makePrimary(index)}
            />
          ))}
        </ul>
      ) : null}
      <ImagePicker
        images={pendingImages.images}
        isDisabled={isSaving}
        onAdd={pendingImages.add}
        onRemove={pendingImages.remove}
      />
      <Lightbox images={images} openIndex={openIndex} title={entry.name} onClose={() => setOpenIndex(null)} />
    </div>
  );
}

export default EntryImageManager;
