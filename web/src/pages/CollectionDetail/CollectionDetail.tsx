import { Pencil } from 'lucide-react';
import { Outlet, useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import ItemsList from '@components/ItemsList';
import LinkButton from '@components/LinkButton';
import { useGoBack } from '@hooks/useGoBack';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import { countLabel } from '@utils/countUtils';
import { formatCents } from '@utils/moneyUtils';
import type { loader } from './collectionDetailLoader';
import { useSection } from '@hooks/useSection';
import { useSectionPaths } from '@hooks/useSectionPaths';
import { SECTION_ENTRY_LABELS, SECTION_ENTRY_NOUNS } from '@utils/sectionUtils';

function CollectionDetail() {
  const sectionPaths = useSectionPaths();
  const section = useSection();
  const entriesWord = SECTION_ENTRY_LABELS[section].toLowerCase();

  const childPage = useMobileChildPage();
  const data = useLoaderData<LoaderDataUtil<typeof loader>>();
  // Back to wherever the collection was opened from; the Collections list for a shared link.
  const goBack = useGoBack(sectionPaths.collections.BASE);
  const { collection } = data;
  const id = String(collection.id);
  const summary = `${countLabel(collection.itemCount, 'item', 'items')} · ${countLabel(collection.totalQuantity, 'piece', 'pieces')} · ${formatCents(collection.totalSpentCents)} total`;

  // On phones a form (edit the collection or an item) is its own page.
  if (childPage) return childPage;

  return (
    <div className="flex flex-col gap-4">
      <ItemsList
        header={{
          title: collection.name,
          description: collection.notes ? `${collection.notes} · ${summary}` : summary,
          onBack: goBack,
          actions: (
            <LinkButton to={sectionPaths.collections.edit(id)} variant="outline">
              <Pencil data-icon="inline-start" aria-hidden="true" />
              Edit
            </LinkButton>
          ),
        }}
        itemsResponse={data.itemsResponse}
        page={data.page}
        pageSize={data.pageSize}
        sort={data.sort}
        categories={data.categories}
        tags={data.tags}
        collections={data.collections}
        emptyTitle={`Nothing in ${collection.name} yet`}
        emptyDescription={`Add ${entriesWord} to it from a ${SECTION_ENTRY_NOUNS[section]}'s page.`}
      />
      <Outlet />
    </div>
  );
}

export default CollectionDetail;
