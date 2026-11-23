import { X } from 'lucide-react';
import IconButton from '@components/IconButton';
import { DISABLED_REASONS } from '@utils/disabledReasonUtils';
import type { PendingImage } from '@utils/pendingImageUtils';
import MainImageControl from './MainImageControl';

type Props = {
  image: PendingImage;
  isMain: boolean;
  isDisabled: boolean;
  onRemove: (image: PendingImage) => void;
  // Set when the first image is the main one and another can be made main.
  onMakeMain?: (image: PendingImage) => void;
};

// The bar over a thumbnail's top edge: main label or star on the left, remove on the right. The bar is what is
// placed over the image, not the buttons: IconButton turns itself `relative` on touch screens (its larger tap
// area), which would undo an `absolute` set on the button itself.
function ThumbnailControls({ image, isMain, isDisabled, onRemove, onMakeMain }: Props) {
  return (
    <div className="absolute inset-x-1 top-1 flex items-start justify-between">
      {onMakeMain ? (
        <MainImageControl image={image} isMain={isMain} isDisabled={isDisabled} onMakeMain={onMakeMain} />
      ) : null}
      <IconButton
        aria-label={`Remove ${image.file.name}`}
        size="sm"
        variant="secondary"
        className="ml-auto"
        disabled={isDisabled}
        disabledReason={DISABLED_REASONS.UPLOADING}
        onClick={() => onRemove(image)}
      >
        <X aria-hidden="true" />
      </IconButton>
    </div>
  );
}

export default ThumbnailControls;
