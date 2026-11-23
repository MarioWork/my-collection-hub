import { deletedIdOrUndefined, prisma } from '../../../lib/prisma.ts';

export const removalRepository = {
  // Its collection items go first (their tags cascade), then the funko, all or nothing.
  deleteWithItems: (id: number): Promise<{ id: number } | undefined> =>
    prisma.$transaction(async (tx) => {
      await tx.collectionItem.deleteMany({ where: { funkoId: id } });

      const write = await tx.funko.deleteMany({ where: { id } });

      return deletedIdOrUndefined(id, write);
    }),
};
