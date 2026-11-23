import { deletedIdOrUndefined, prisma } from '../../../lib/prisma.ts';
import { FUNKO_ENTRY_WHERE } from '../funkos.repository.ts';

export const removalRepository = {
  // Its collection items go first (their tags cascade), then the funko's entry (its details and image rows cascade),
  // all or nothing.
  deleteWithItems: (id: number): Promise<{ id: number } | undefined> =>
    prisma.$transaction(async (tx) => {
      await tx.collectionItem.deleteMany({ where: { entryId: id, entry: FUNKO_ENTRY_WHERE } });

      const write = await tx.entry.deleteMany({ where: { id, ...FUNKO_ENTRY_WHERE } });

      return deletedIdOrUndefined(id, write);
    }),
};
