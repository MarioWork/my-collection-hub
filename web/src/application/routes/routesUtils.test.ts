import { ManagedListUtil, SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from './routesUtils';

describe('sectionRoutesPaths', () => {
  it('builds every section’s pages under its own segment', () => {
    const statues = sectionRoutesPaths(SectionUtil.STATUES);

    expect(statues.HOME).toBe('/statues');
    expect(statues.catalogue.detail('7')).toBe('/statues/catalogue/7');
    expect(statues.collections.editItem('2', '9')).toBe('/statues/collections/2/items/9/edit');
    expect(statues.tags.update('4')).toBe('/statues/tags/4');
    expect(statues.configurations.add(ManagedListUtil.CATEGORIES)).toBe('/statues/configurations/categories/add');
  });

  it('gives the route patterns when called without ids', () => {
    const funko = sectionRoutesPaths(SectionUtil.FUNKO);

    expect(funko.collections.detail()).toBe('/funko/collections/:collectionId');
    expect(funko.configurations.value()).toBe('/funko/configurations/:listKind/:valueId');
  });
});
