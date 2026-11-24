import { useLoaderData } from 'react-router';
import type { TagApiModel } from '@app-types/models';
import { ExportListKindUtil, ExportScopeUtil, type LoaderDataUtil } from '@app-types/utility';
import type { ManageRow } from '@components/ManageList';
import ManageListPage from '@components/ManageListPage';
import { countLabel } from '@utils/countUtils';
import { PAGE_ICONS } from '@utils/navigationUtils';
import type { loader } from './tagListLoader';
import { useSectionPaths } from '@hooks/useSectionPaths';

// The row's meta line for one that nothing uses yet.
const NOT_USED_META = 'Not used yet';

const ITEM_NOUN = 'item';
const ITEMS_NOUN = 'items';

function toRow(tag: TagApiModel): ManageRow {
  const isInUse = tag.itemCount > 0;

  return {
    id: tag.id,
    name: tag.name,
    notes: tag.notes,
    meta: isInUse ? countLabel(tag.itemCount, ITEM_NOUN, ITEMS_NOUN) : NOT_USED_META,
    isDeletable: true,
    entryExportScope: ExportScopeUtil.TAG,
    exportDisabledReason: isInUse ? undefined : `No item carries ${tag.name} yet.`,
    deleteDescription: isInUse
      ? `The label comes off ${countLabel(tag.itemCount, ITEM_NOUN, ITEMS_NOUN)}. They stay in their collections.`
      : 'Nothing uses this label yet.',
  };
}

function TagList() {
  const sectionPaths = useSectionPaths();
  const { tags } = useLoaderData<LoaderDataUtil<typeof loader>>();

  return (
    <ManageListPage
      icon={PAGE_ICONS.TAGS}
      title="Tags"
      description="Labels on your items: which box, which shelf, anything you like. Deleting one only removes the label."
      noun="tag"
      pluralNoun="tags"
      exportKind={ExportListKindUtil.TAGS}
      rows={tags.map(toRow)}
      hasNotes
      rowPath={sectionPaths.tags.update}
      addPath={sectionPaths.tags.ADD}
      emptyTitle="No tags yet"
      emptyDescription="Add the first one, like Box 1 or Display shelf."
      // Tags label the user's own items, not the entries: every signed-in user may edit them.
    />
  );
}

export default TagList;
