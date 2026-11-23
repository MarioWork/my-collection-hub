import { useState } from 'react';
import type { EntryImageApiModel } from '@app-types/models';
import DisabledReason from '@components/DisabledReason';
import EntryImage from '@components/EntryImage';
import Lightbox from '@components/Lightbox';
import ImageThumbnail from '@components/ImageThumbnail';
import { reasonWhen } from '@utils/disabledReasonUtils';
import ImageDownloadButton from '@components/ImageDownloadButton';

// Any section's entry with its images.
type GalleryEntry = { name: string; images: EntryImageApiModel[] };

type Props = {
  entry: GalleryEntry;
};

type FrameProps = {
  entryName: string;
  hero: EntryImageApiModel | undefined;
  heroIndex: number;
  imageCount: number;
  onOpen: () => void;
};

const HERO_SIZES = '(min-width: 1024px) 480px, 100vw';
const NO_IMAGE_REASON = 'No image yet. Use Edit to add one.';
const MAIN_IMAGE_INDEX = 0;

// The big frame: the shown image, a button that opens it full size, and its download button in the corner.
function GalleryFrame({ entryName, hero, heroIndex, imageCount, onOpen }: FrameProps) {
  return (
    <div className="relative">
      <DisabledReason reason={reasonWhen(!hero, NO_IMAGE_REASON)} mode="wrapper" wrapperClassName="flex w-full">
        <button
          type="button"
          onClick={onOpen}
          disabled={!hero}
          aria-label={hero ? `Open image ${heroIndex + 1} of ${imageCount} full size` : undefined}
          className="mx-auto aspect-3/4 max-h-[55svh] w-full overflow-hidden rounded-2xl bg-card shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-default @3xl:max-h-120"
        >
          <EntryImage
            image={hero ?? null}
            alt={entryName}
            sizes={HERO_SIZES}
            fit="contain"
            isPriority
            className="size-full"
          />
        </button>
      </DisabledReason>
      {hero ? (
        <ImageDownloadButton
          url={hero.url}
          entryName={entryName}
          imageNumber={heroIndex + 1}
          // Beside (not inside) the button that opens the viewer, pinned to the frame's corner.
          className="absolute right-2 bottom-3"
        />
      ) : null}
    </div>
  );
}

// The big frame, the thumbnail strip and the viewer, in a tile like the page's other sections (so the grey no-image
// placeholder stands out from the page). A thumbnail only previews its image in the frame; the main image
// stays as it is (it changes in Edit). The frame opens the image on show full size.
function EntryGallery({ entry }: Props) {
  const [shownIndex, setShownIndex] = useState(MAIN_IMAGE_INDEX);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { images } = entry;
  // An image deleted in Edit can leave the index past the end: fall back to the main image.
  const isShownIndexValid = shownIndex < images.length;
  const heroIndex = isShownIndexValid ? shownIndex : MAIN_IMAGE_INDEX;
  const hero = images[heroIndex];
  const hasStrip = images.length > 1;

  return (
    <section aria-label="Images" className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <GalleryFrame
        entryName={entry.name}
        hero={hero}
        heroIndex={heroIndex}
        imageCount={images.length}
        onOpen={() => setOpenIndex(heroIndex)}
      />
      {hasStrip ? (
        <ul className="-m-1 flex gap-2 overflow-x-auto p-1" aria-label="All images">
          {images.map((image, index) => (
            <li key={image.id} className="shrink-0">
              <ImageThumbnail
                image={image}
                label={`Show image ${index + 1} of ${images.length}${index === MAIN_IMAGE_INDEX ? ' (main image)' : ''}`}
                isHighlighted={index === heroIndex}
                isPressed={index === heroIndex}
                onClick={() => setShownIndex(index)}
              />
            </li>
          ))}
        </ul>
      ) : null}
      <Lightbox images={images} openIndex={openIndex} title={entry.name} onClose={() => setOpenIndex(null)} />
    </section>
  );
}

export default EntryGallery;
