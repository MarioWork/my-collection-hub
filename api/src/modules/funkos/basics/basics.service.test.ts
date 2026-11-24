import { ConflictError } from '../../../lib/httpErrors.ts';
import { addFunko } from './basics.service.ts';

vi.mock('./basics.repository.ts', () => ({
  basicsRepository: {
    findIdByIdentity: vi.fn(),
    create: vi.fn(),
    findManyByIds: vi.fn(),
    primaryImagesByFunkoIds: vi.fn(),
  },
}));

vi.mock('../funkos.repository.ts', () => ({
  funkosRepository: {
    collectionsByFunkoIds: vi.fn(),
  },
}));

vi.mock('../../categories/categories.service.ts', () => ({
  categoryExistsInSection: vi.fn(),
}));

vi.mock('../../series/series.service.ts', () => ({
  seriesExistsInSection: vi.fn(),
}));

const { basicsRepository } = await import('./basics.repository.ts');
const { categoryExistsInSection } = await import('../../categories/categories.service.ts');
const { seriesExistsInSection } = await import('../../series/series.service.ts');

const EXISTING_ID = 42;
const CATEGORY_ID = 1;
const SERIES_ID = 3;
const INPUT = {
  name: 'Thanos',
  number: '78',
  categoryId: CATEGORY_ID,
  seriesId: SERIES_ID,
  exclusive: '',
  collectionIds: [1],
};

describe('addFunko', () => {
  it('throws ConflictError carrying the existing id when the identity is taken', async () => {
    vi.mocked(categoryExistsInSection).mockResolvedValue(true);
    vi.mocked(seriesExistsInSection).mockResolvedValue(true);
    vi.mocked(basicsRepository.findIdByIdentity).mockResolvedValue({ id: EXISTING_ID });

    const attempt = addFunko(INPUT);

    await expect(attempt).rejects.toBeInstanceOf(ConflictError);
    await expect(attempt).rejects.toMatchObject({ code: 'CONFLICT', existingId: EXISTING_ID });
    expect(basicsRepository.create).not.toHaveBeenCalled();
  });

  it('throws a VALIDATION_ERROR when the category does not exist in the Funko section', async () => {
    vi.mocked(categoryExistsInSection).mockResolvedValue(false);

    const attempt = addFunko(INPUT);

    await expect(attempt).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
      statusCode: 400,
      message: `Category ${CATEGORY_ID} does not exist in the funko's section (Funko)`,
    });
    expect(categoryExistsInSection).toHaveBeenCalledWith(CATEGORY_ID, 'FUNKO');
    expect(basicsRepository.findIdByIdentity).not.toHaveBeenCalled();
  });
});
