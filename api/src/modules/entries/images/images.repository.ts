import type { Prisma } from '../../../generated/prisma/client.ts';
import { ID_SELECT, prisma } from '../../../lib/prisma.ts';

const IMAGE_SELECT = {
  id: true,
  entryId: true,
  fileKey: true,
  width: true,
  height: true,
  sizeBytes: true,
  contentHash: true,
  placeholder: true,
  position: true,
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.EntryImageSelect;

const FILE_KEY_SELECT = { fileKey: true } as const;

export type EntryImageRow = Prisma.EntryImageGetPayload<{ select: typeof IMAGE_SELECT }>;

export type NewEntryImage = Omit<Prisma.EntryImageUncheckedCreateInput, 'id' | 'createdAt' | 'updatedAt'>;

export type StoredFileUpdate = Pick<
  EntryImageRow,
  'fileKey' | 'width' | 'height' | 'sizeBytes' | 'contentHash' | 'placeholder'
>;

const POSITION_ORDER = [
  { position: 'asc' },
  { id: 'asc' },
] as const satisfies Prisma.EntryImageOrderByWithRelationInput[];

export const entryImagesRepository = {
  // Whether the parent entry (of any section) is there, read here so this job never imports the module's service back.
  entryExists: async (entryId: number): Promise<boolean> => (await prisma.entry.count({ where: { id: entryId } })) > 0,

  listByEntry: async (entryId: number): Promise<EntryImageRow[]> => {
    const images = await prisma.entryImage.findMany({
      where: { entryId },
      select: IMAGE_SELECT,
      orderBy: [...POSITION_ORDER],
    });

    return images;
  },

  findById: async (entryId: number, imageId: number): Promise<EntryImageRow | undefined> => {
    const image = await prisma.entryImage.findFirst({ where: { entryId, id: imageId }, select: IMAGE_SELECT });

    return image ?? undefined;
  },

  findIdByHash: async (entryId: number, contentHash: string) =>
    (await prisma.entryImage.findFirst({ where: { entryId, contentHash }, select: ID_SELECT })) ?? undefined,

  countByEntry: (entryId: number): Promise<number> => prisma.entryImage.count({ where: { entryId } }),

  nextPosition: async (entryId: number): Promise<number> => {
    const totals = await prisma.entryImage.aggregate({ where: { entryId }, _max: { position: true } });

    return (totals._max.position ?? -1) + 1;
  },

  create: (data: NewEntryImage): Promise<EntryImageRow> => prisma.entryImage.create({ data, select: IMAGE_SELECT }),

  replaceFile: async (imageId: number, data: StoredFileUpdate): Promise<EntryImageRow | undefined> => {
    const [updated] = await prisma.entryImage.updateManyAndReturn({
      where: { id: imageId },
      data,
      select: IMAGE_SELECT,
    });

    return updated;
  },

  // Positions follow the order of `imageIds`; runs in one transaction so a half-applied order never shows.
  setPositions: async (entryId: number, imageIds: number[]): Promise<void> => {
    await prisma.$transaction(
      imageIds.map((imageId, position) =>
        prisma.entryImage.updateMany({ where: { entryId, id: imageId }, data: { position } }),
      ),
    );
  },

  // Read and delete in one transaction, so the file key returned is the one of the row that went.
  delete: (entryId: number, imageId: number): Promise<{ fileKey: string } | undefined> =>
    prisma.$transaction(async (tx) => {
      const image = await tx.entryImage.findFirst({
        where: { entryId, id: imageId },
        select: FILE_KEY_SELECT,
      });

      if (!image) return undefined;

      await tx.entryImage.delete({ where: { id: imageId } });

      return image;
    }),
};
