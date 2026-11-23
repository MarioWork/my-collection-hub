import { Outlet, useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import ItemsList from '@components/ItemsList';
import LinkButton from '@components/LinkButton';
import { useGoBack } from '@hooks/useGoBack';
import type { loader } from './allItemsLoader';
import { useSectionPaths } from '@hooks/useSectionPaths';

// Every item across every collection: "everything in Box 3", whatever list it is in.
function AllItems() {
  const sectionPaths = useSectionPaths();

  const data = useLoaderData<LoaderDataUtil<typeof loader>>();
  const goBack = useGoBack(sectionPaths.collections.BASE);

  return (
    <div className="flex flex-col gap-4">
      <ItemsList
        header={{
          title: 'All items',
          description: 'Across every collection. Filter by tag to find a box.',
          onBack: goBack,
        }}
        itemsResponse={data.itemsResponse}
        page={data.page}
        pageSize={data.pageSize}
        sort={data.sort}
        categories={data.categories}
        tags={data.tags}
        collections={data.collections}
        hasCollectionFilter
        emptyTitle="No items yet"
        emptyDescription="Add a funko to a collection and it shows up here."
        emptyAction={<LinkButton to={sectionPaths.ADD}>Add funko</LinkButton>}
      />
      <Outlet />
    </div>
  );
}

export default AllItems;
