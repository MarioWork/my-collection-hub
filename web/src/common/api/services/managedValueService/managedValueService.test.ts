import { SectionUtil } from '@app-types/utility';
import managedValueService, { ManagedValueApiLists } from './managedValueService';

const ONE_PAGE = { page: '1', size: '50' };

describe('getManagedValues', () => {
  it('lists the Statues makers with how many statues use each', async () => {
    const response = await managedValueService.getManagedValues(ManagedValueApiLists.MAKERS, {
      section: SectionUtil.STATUES,
      pagination: ONE_PAGE,
    });

    expect(response.data.map((value) => [value.name, value.entryCount])).toEqual(
      expect.arrayContaining([
        ['Sideshow', 1],
        ['Iron Studios', 1],
      ]),
    );
  });

  it('has no makers in another section', async () => {
    const response = await managedValueService.getManagedValues(ManagedValueApiLists.SCALES, {
      section: SectionUtil.BOOKS,
      pagination: ONE_PAGE,
    });

    expect(response.totalResultNumber).toBe(0);
  });
});

describe('addManagedValue', () => {
  it('answers 409 for a name already in the section', async () => {
    const result = await managedValueService.addManagedValue(ManagedValueApiLists.SCALES, {
      section: SectionUtil.STATUES,
      name: '1:4',
    });

    expect(result).toMatchObject({ success: false, error: { statusCode: 409 } });
  });
});

describe('deleteManagedValue', () => {
  it('answers 409 in words for a scale a statue uses', async () => {
    const scales = await managedValueService.getManagedValues(ManagedValueApiLists.SCALES, {
      section: SectionUtil.STATUES,
      pagination: ONE_PAGE,
    });
    const used = scales.data.find((value) => value.entryCount > 0);

    const result = await managedValueService.deleteManagedValue(ManagedValueApiLists.SCALES, used?.id ?? 0);

    expect(result).toMatchObject({
      success: false,
      error: { statusCode: 409, message: 'Statues still use this scale. Move them to another scale first' },
    });
  });
});
