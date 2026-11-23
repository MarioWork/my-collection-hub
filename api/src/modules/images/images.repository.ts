import type { Prisma } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';

const LINKED_IMAGE_SELECT = {
  id: true,
  entryId: true,
  fileKey: true,
  width: true,
  height: true,
  sizeBytes: true,
  placeholder: true,
  position: true,
  createdAt: true,
  entry: { select: { section: true, name: true, funkoDetails: { select: { number: true } } } },
} as const satisfies Prisma.EntryImageSelect;

// A funko's number; an entry with no funko details (none yet) has none.
const NO_NUMBER = '';

export type LinkedImageRow = Awaited<ReturnType<typeof imagesRepository.listLinked>>[number];

export const imagesRepository = {
  // Every image row with its entry (a funko). One user's collection: a few hundred rows, so the service filters,
  // sorts and pages them together with the loose files on disk. Every entry's images are listed, so none of them is
  // ever taken for a loose file.
  listLinked: async () => {
    const images = await prisma.entryImage.findMany({ select: LINKED_IMAGE_SELECT });

    return images.map(({ entry, entryId, ...image }) => ({
      ...image,
      funkoId: entryId,
      funkoSection: entry.section,
      funkoName: entry.name,
      funkoNumber: entry.funkoDetails?.number ?? NO_NUMBER,
    }));
  },
};
