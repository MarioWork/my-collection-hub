import { Camera, ImagePlus } from 'lucide-react';
import { useRef, type ChangeEvent, type ReactNode } from 'react';
import { CAMERA_ACCEPT, LIBRARY_ACCEPT, MAX_IMAGES_PER_BATCH, type PendingImage } from '@utils/pendingImageUtils';
import PendingImageList from './components/PendingImageList';
import PickButton from './components/PickButton';
import { DISABLED_REASONS, reasonWhen } from '@utils/disabledReasonUtils';

const FULL_BATCH_REASON = `${MAX_IMAGES_PER_BATCH} images is the most at once. Remove one to add another.`;

type Props = {
  images: PendingImage[];
  isDisabled: boolean;
  onAdd: (files: File[]) => void;
  onRemove: (image: PendingImage) => void;
  // Set when the order matters (a new entry): the first image is the main one, and any other can be made main.
  onMakeMain?: (image: PendingImage) => Promise<void>;
  // When the caller needs an image and has none: the id of the message to link to the pick button.
  errorId?: string;
  // Rendered after the pick buttons, e.g. an Upload button.
  children?: ReactNode;
};

// Pick from the library (several) or take one image, and see previews. Holds no images itself: the caller decides
// when they are sent.
function ImagePicker({ images, isDisabled, onAdd, onRemove, onMakeMain, errorId, children }: Props) {
  const libraryInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const canAddMore = images.length < MAX_IMAGES_PER_BATCH;
  const pickDisabledReason = isDisabled ? DISABLED_REASONS.UPLOADING : reasonWhen(!canAddMore, FULL_BATCH_REASON);

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, MAX_IMAGES_PER_BATCH - images.length);

    onAdd(files);
    // iOS replaces input.files each time; clearing lets the same picker add again.
    event.target.value = '';
  };

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={libraryInput}
        type="file"
        accept={LIBRARY_ACCEPT}
        multiple
        className="sr-only"
        // Opened by the visible buttons below; out of the tab order so focus never lands on an invisible input.
        tabIndex={-1}
        aria-label="Image files"
        onChange={addFiles}
      />
      <input
        ref={cameraInput}
        type="file"
        accept={CAMERA_ACCEPT}
        capture="environment"
        className="sr-only"
        tabIndex={-1}
        aria-label="Camera image"
        onChange={addFiles}
      />
      <div className="flex flex-wrap gap-2">
        <PickButton
          label="Choose images"
          icon={ImagePlus}
          isDisabled={!canAddMore || isDisabled}
          disabledReason={pickDisabledReason}
          errorId={errorId}
          onClick={() => libraryInput.current?.click()}
        />
        <PickButton
          label="Use camera"
          icon={Camera}
          isDisabled={!canAddMore || isDisabled}
          disabledReason={pickDisabledReason}
          className="pointer-fine:hidden"
          onClick={() => cameraInput.current?.click()}
        />
        {children}
      </div>
      <PendingImageList images={images} isDisabled={isDisabled} onRemove={onRemove} onMakeMain={onMakeMain} />
    </div>
  );
}

export default ImagePicker;
