import { useEffect, useRef, useState } from 'react';
import { releasePreviews, toPendingImages, type PendingImage } from '@utils/pendingImageUtils';
import { withViewTransition } from '@utils/viewTransitionUtils';

// The images picked for a funko that does not exist yet. They are sent with the form; the previews are given back
// when the form goes away (saved, or left), so a long adding session does not keep every image in memory.
export function usePendingImages() {
  const [images, setImages] = useState<PendingImage[]>([]);
  const latestImages = useRef<PendingImage[]>([]);

  useEffect(() => {
    latestImages.current = images;
  }, [images]);

  useEffect(() => () => releasePreviews(latestImages.current), []);

  // Adding and removing glide too: the thumbnails and the sections below make room or close the gap smoothly.
  const add = (files: File[]) =>
    void withViewTransition(() => setImages((current) => [...current, ...toPendingImages(files)]));

  const removeGliding = async (image: PendingImage) => {
    await withViewTransition(() => setImages((current) => current.filter((candidate) => candidate.id !== image.id)));
    // The preview is released once the transition no longer shows it.
    releasePreviews([image]);
  };

  const remove = (image: PendingImage) => void removeGliding(image);

  // The first image is the main one (the grid shows it), so making one main moves it to the front, gliding there.
  const makeMain = (image: PendingImage) =>
    withViewTransition(() =>
      setImages((current) => [image, ...current.filter((candidate) => candidate.id !== image.id)]),
    );

  return { images, add, remove, makeMain };
}
