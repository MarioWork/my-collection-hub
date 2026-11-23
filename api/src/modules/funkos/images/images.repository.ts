import type { Prisma } from '../../../generated/prisma/client.ts';
import { ID_SELECT, prisma } from '../../../lib/prisma.ts';
import { FUNKO_ENTRY_WHERE } from '../funkos.repository.ts';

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

type SelectedImage = Prisma.EntryImageGetPayload<{ select: typeof IMAGE_SELECT }>;

// An entry image, with the entry's id called what it is here: the funko's id.
export type FunkoImageRow = Omit<SelectedImage, 'entryId'> & { funkoId: number };

export type NewFunkoImage = Omit<
  Prisma.EntryImageUncheckedCreateInput,
  'id' | 'entryId' | 'createdAt' | 'updatedAt'
> & {
  funkoId: number;
};

export type StoredFileUpdate = Pick<
  FunkoImageRow,
  'fileKey' | 'width' | 'height' | 'sizeBytes' | 'contentHash' | 'placeholder'
>;

const POSITION_ORDER = [
  { position: 'asc' },
  { id: 'asc' },
] as const satisfies Prisma.EntryImageOrderByWithRelationInput[];

function toRow({ entryId, ...image }: SelectedImage): FunkoImageRow {
  return { ...image, funkoId: entryId };
}

export const funkoImagesRepository = {
  // Whether the parent funko is there, read here so this sub-resource never imports the parent's service back.
  funkoExists: async (funkoId: number): Promise<boolean> =>
    (await prisma.entry.count({ where: { id: funkoId, ...FUNKO_ENTRY_WHERE } })) > 0,

  listByFunko: async (funkoId: number): Promise<FunkoImageRow[]> => {
    const images = await prisma.entryImage.findMany({
      where: { entryId: funkoId },
      select: IMAGE_SELECT,
      orderBy: [...POSITION_ORDER],
    });

    return images.map(toRow);
  },

  findById: async (funkoId: number, imageId: number): Promise<FunkoImageRow | undefined> => {
    const image = await prisma.entryImage.findFirst({ where: { entryId: funkoId, id: imageId }, select: IMAGE_SELECT });

    return image ? toRow(image) : undefined;
  },

  findIdByHash: async (funkoId: number, contentHash: string) =>
    (await prisma.entryImage.findFirst({ where: { entryId: funkoId, contentHash }, select: ID_SELECT })) ?? undefined,

  countByFunko: (funkoId: number): Promise<number> => prisma.entryImage.count({ where: { entryId: funkoId } }),

  nextPosition: async (funkoId: number): Promise<number> => {
    const totals = await prisma.entryImage.aggregate({ where: { entryId: funkoId }, _max: { position: true } });

    return (totals._max.position ?? -1) + 1;
  },

  create: async ({ funkoId, ...data }: NewFunkoImage): Promise<FunkoImageRow> =>
    toRow(await prisma.entryImage.create({ data: { ...data, entryId: funkoId }, select: IMAGE_SELECT })),

  replaceFile: async (imageId: number, data: StoredFileUpdate): Promise<FunkoImageRow | undefined> => {
    const [updated] = await prisma.entryImage.updateManyAndReturn({
      where: { id: imageId },
      data,
      select: IMAGE_SELECT,
    });

    return updated ? toRow(updated) : undefined;
  },

  // Positions follow the order of `imageIds`; runs in one transaction so a half-applied order never shows.
  setPositions: async (funkoId: number, imageIds: number[]): Promise<void> => {
    await prisma.$transaction(
      imageIds.map((imageId, position) =>
        prisma.entryImage.updateMany({ where: { entryId: funkoId, id: imageId }, data: { position } }),
      ),
    );
  },

  // Read and delete in one transaction, so the file key returned is the one of the row that went.
  delete: (funkoId: number, imageId: number): Promise<{ fileKey: string } | undefined> =>
    prisma.$transaction(async (tx) => {
      const image = await tx.entryImage.findFirst({
        where: { entryId: funkoId, id: imageId },
        select: FILE_KEY_SELECT,
      });

      if (!image) return undefined;

      await tx.entryImage.delete({ where: { id: imageId } });

      return image;
    }),
};
