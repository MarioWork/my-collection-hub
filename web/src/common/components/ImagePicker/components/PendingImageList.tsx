import { useState } from 'react';
import Lightbox from '@components/Lightbox';
import type { PendingImage } from '@utils/pendingImageUtils';
import { cn } from '@utils/classNameUtils';
import { LINK_FOCUS_CLASS } from '@utils/focusUtils';
import ThumbnailControls from './ThumbnailControls';

type Props = {
  images: PendingImage[];
  isDisabled: boolean;
  onRemove: (image: PendingImage) => void;
  // Set when the first image is the main one and another can be made main.
  onMakeMain?: (image: PendingImage) => Promise<void>;
};

const LIST_LABEL = 'Images to upload';
const VIEW_BUTTON_ID_PREFIX = 'pending-image-view';
// Names each thumbnail for the View Transition when one is made main; the class picks up its timing in index.css.
const TRANSITION_NAME_PREFIX = 'pending-image';

function viewButtonId(image: PendingImage): string {
  return `${VIEW_BUTTON_ID_PREFIX}-${image.id}`;
}

// The picked images as thumbnails: click one to see it big (and flip through the rest), make it main, or remove it.
function PendingImageList({ images, isDisabled, onRemove, onMakeMain }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const viewerImages = images.map((image) => ({ id: image.id, url: image.previewUrl }));

  // The star the user pressed turns into the "Main" label, so focus follows the image to its new place.
  const makeMain = async (image: PendingImage) => {
    await onMakeMain?.(image);
    document.getElementById(viewButtonId(image))?.focus();
  };

  if (images.length === 0) return null;

  return (
    <>
      <ul className="grid grid-cols-4 gap-2 @md:grid-cols-6" aria-label={LIST_LABEL}>
        {images.map((image, index) => (
          <li
            key={image.id}
            style={{ viewTransitionName: `${TRANSITION_NAME_PREFIX}-${image.id}` }}
            className="relative aspect-3/4 overflow-hidden rounded-lg bg-muted [view-transition-class:pending-image]"
          >
            <button
              id={viewButtonId(image)}
              type="button"
              aria-label={`View ${image.file.name}`}
              onClick={() => setOpenIndex(index)}
              className={cn('size-full cursor-zoom-in', LINK_FOCUS_CLASS)}
            >
              <img src={image.previewUrl} alt="" className="size-full object-cover" />
            </button>
            <ThumbnailControls
              image={image}
              isMain={index === 0}
              isDisabled={isDisabled}
              onRemove={onRemove}
              onMakeMain={onMakeMain ? (chosen) => void makeMain(chosen) : undefined}
            />
          </li>
        ))}
      </ul>
      <Lightbox images={viewerImages} openIndex={openIndex} title={LIST_LABEL} onClose={() => setOpenIndex(null)} />
    </>
  );
}

export default PendingImageList;
