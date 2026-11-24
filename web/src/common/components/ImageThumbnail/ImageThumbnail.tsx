import type { EntryImageApiModel } from '@app-types/models';
import EntryImage from '@components/EntryImage';
import { cn } from '@utils/classNameUtils';

type Props = {
  image: EntryImageApiModel;
  // The button's name: "Show image 2 of 3", "Open image 1 of 3 (main image)".
  label: string;
  // Ringed: the image shown in the big frame (an entry's page) or the main image (edit).
  isHighlighted: boolean;
  // Set where the thumbnails pick the image on show, so assistive tech hears which one is picked.
  isPressed?: boolean;
  onClick: () => void;
};

const THUMB_SIZES = '96px';

// One small image in a strip.
function ImageThumbnail({ image, label, isHighlighted, isPressed, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={isPressed}
      className={cn(
        'block aspect-3/4 w-20 overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        isHighlighted && 'ring-2 ring-primary ring-offset-2 ring-offset-background',
      )}
    >
      <EntryImage image={image} alt="" sizes={THUMB_SIZES} className="size-full" />
    </button>
  );
}

export default ImageThumbnail;
