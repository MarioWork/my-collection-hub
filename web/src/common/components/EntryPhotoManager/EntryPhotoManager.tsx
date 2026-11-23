import { useState } from 'react';
import { useFetcher } from 'react-router';
import type { EntryImageApiModel, EntryImageId, EntryId } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import Lightbox from '@components/Lightbox';
import { useSectionPaths } from '@hooks/useSectionPaths';
import PhotoUploader from './components/PhotoUploader';
import { createFormData } from '@utils/formDataUtils';
import EditablePhotoThumbnail from './components/EditablePhotoThumbnail';
import type { MoveDirection } from './types';

// Any section's entry with its photos (a funko, a statue).
type PhotoManagedEntry = { id: EntryId; name: string; images: EntryImageApiModel[] };

type Props = {
  entry: PhotoManagedEntry;
};

// The photos while editing: each one's ⋯ menu (main photo, order, rotate, delete) and the uploader. These changes
// apply right away, as each one is saved on its own; order changes go through one PATCH.
function EntryPhotoManager({ entry }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const orderFetcher = useFetcher<JSONResponseUtil>();
  const { catalogue } = useSectionPaths();
  const { images } = entry;
  const imagesPath = catalogue.images(String(entry.id));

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
            <EditablePhotoThumbnail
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
      <PhotoUploader actionPath={imagesPath} />
      <Lightbox images={images} openIndex={openIndex} title={entry.name} onClose={() => setOpenIndex(null)} />
    </div>
  );
}

export default EntryPhotoManager;
