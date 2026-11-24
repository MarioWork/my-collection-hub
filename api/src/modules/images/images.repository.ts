import type { Prisma } from '../../generated/prisma/client.ts';
import { prisma } from '../../lib/prisma.ts';
import type { Section } from '../../lib/sections.ts';

// The details that hold each section's code (see SECTION_CODES).
const CODE_DETAILS_SELECT = {
  funkoDetails: { select: { number: true } },
  legoDetails: { select: { setNumber: true } },
  bookDetails: { select: { isbn: true } },
} as const satisfies Prisma.EntrySelect;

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
  entry: { select: { section: true, name: true, ...CODE_DETAILS_SELECT } },
} as const satisfies Prisma.EntryImageSelect;

type CodeDetails = Prisma.EntryGetPayload<{ select: typeof CODE_DETAILS_SELECT }>;

// What tells an entry apart within its section, beside its name: a funko's box number, a Lego set's number, a book's
// ISBN. Statues, media titles and games have none, so null, as for an entry that left it empty.
const SECTION_CODES: Record<Section, (details: CodeDetails) => string | null> = {
  FUNKO: (details) => details.funkoDetails?.number ?? null,
  LEGO: (details) => details.legoDetails?.setNumber ?? null,
  BOOKS: (details) => details.bookDetails?.isbn ?? null,
  STATUES: () => null,
  MEDIA: () => null,
  GAMES: () => null,
};

export type LinkedImageRow = Awaited<ReturnType<typeof imagesRepository.listLinked>>[number];

export const imagesRepository = {
  // Every image row with its entry. One user's collection: a few hundred rows, so the service filters,
  // sorts and pages them together with the loose files on disk. Every entry's images are listed, so none of them is
  // ever taken for a loose file.
  listLinked: async () => {
    const images = await prisma.entryImage.findMany({ select: LINKED_IMAGE_SELECT });

    return images.map(({ entry, ...image }) => ({
      ...image,
      entrySection: entry.section,
      entryName: entry.name,
      entryCode: SECTION_CODES[entry.section](entry),
    }));
  },
};
