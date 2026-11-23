import type { CategoryApiModel } from '@app-types/models';
import { ExportFunkosScopeUtil, ExportListKindUtil } from '@app-types/utility';
import { CATEGORY_ROUTES_PATHS } from '@application/routes/routesUtils';
import type { ManageRow } from '@components/ManageList';
import { PAGE_ICONS } from '@utils/navigationUtils';
import ManageListSection from './ManageListSection';

type Props = {
  categories: CategoryApiModel[];
};

// The row's meta line for one that nothing uses yet.
const NOT_USED_META = 'Not used yet';
const EMPTY_DESCRIPTION = 'Add the first line; new funkos pick from this list.';

function toRow(category: CategoryApiModel): ManageRow {
  const isInUse = category.funkoCount > 0;

  return {
    id: category.id,
    name: category.name,
    notes: null,
    meta: isInUse ? `${category.funkoCount} funkos` : NOT_USED_META,
    isDeletable: !isInUse,
    exportScope: ExportFunkosScopeUtil.CATEGORY,
    exportDisabledReason: isInUse ? undefined : `No funko is in ${category.name} yet.`,
    deleteDescription: 'No funko uses this line. This cannot be undone.',
  };
}

function CategoriesSection({ categories }: Props) {
  return (
    <ManageListSection
      icon={PAGE_ICONS.CATEGORIES}
      title="Categories"
      description="The line printed on the box, like Pop! Marvel. A line with funkos in it cannot be deleted."
      noun="category"
      pluralNoun="categories"
      exportKind={ExportListKindUtil.CATEGORIES}
      rows={categories.map(toRow)}
      rowPath={CATEGORY_ROUTES_PATHS.update}
      addPath={CATEGORY_ROUTES_PATHS.ADD}
      emptyTitle="No categories yet"
      emptyDescription={EMPTY_DESCRIPTION}
    />
  );
}

export default CategoriesSection;
