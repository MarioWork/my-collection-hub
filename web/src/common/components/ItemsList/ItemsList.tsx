import type { ComponentProps, ReactNode } from 'react';
import type { CategoryApiModel, CollectionApiModel, CollectionItemApiModel, TagApiModel } from '@app-types/models';
import type { ResponseWithPaginationUtil } from '@app-types/utility';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import PageHeader from '@components/PageHeader';
import type { SortOption } from '@components/SortSelect';
import { useIsRefreshing } from '@hooks/useIsRefreshing';
import { useItemActions } from '@hooks/useItemActions';
import { useItemListParams } from '@hooks/useItemListParams';
import { useLayoutPreference } from '@hooks/useLayoutPreference';
import { cn } from '@utils/classNameUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS } from '@utils/motionUtils';
import { ItemsListContext } from './ItemsListContext';
import ItemsEmpty from './components/ItemsEmpty';
import ItemsResults from './components/ItemsResults';
import ItemsToolbar from './components/ItemsToolbar';
import ListPagination from '@components/ListPagination';

type Props = {
  // The page's title, back link and actions; the toolbar (search, sort, filters, layout) goes inside that tile.
  header: Omit<ComponentProps<typeof PageHeader>, 'children'>;
  itemsResponse: ResponseWithPaginationUtil<CollectionItemApiModel>;
  page: number;
  pageSize: number;
  sort: SortOption;
  categories: CategoryApiModel[];
  tags: TagApiModel[];
  collections: CollectionApiModel[];
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
};

const ITEMS_LAYOUT_STORAGE_KEY = 'items.layout';

// The page header with the toolbar in it, then one tile with the items as a large or small grid (the default is the large one) or as a list (a table from `lg`,
// rows below it) and the pager: a collection's page.
function ItemsList({
  header,
  itemsResponse,
  page,
  pageSize,
  sort,
  categories,
  tags,
  collections,
  emptyTitle,
  emptyDescription,
  emptyAction,
}: Props) {
  const isRefreshing = useIsRefreshing();
  const { busyItemId, move, remove, lastCopyItem, dismissLastCopy } = useItemActions();
  // The dialog closes by itself once the entry is gone from the list.
  const isLastCopyListed = itemsResponse.data.some((item) => item.id === lastCopyItem?.id);
  const { layout, density, setLayout } = useLayoutPreference(ITEMS_LAYOUT_STORAGE_KEY);
  const hasItems = itemsResponse.data.length > 0;
  const { query, chips, setQuery, clearFilters } = useItemListParams({ categories, tags });
  const isFiltered = query.length > 0 || chips.length > 0;
  const contextValue = { categories, tags, collections, busyItemId, move, remove };

  const clearAll = () => {
    setQuery('');
    clearFilters();
  };

  return (
    <ItemsListContext value={contextValue}>
      <div className="flex flex-col gap-4">
        <PageHeader {...header}>
          <ItemsToolbar
            resultCount={itemsResponse.totalResultNumber}
            sort={sort}
            layout={layout}
            onLayoutChange={setLayout}
          />
        </PageHeader>
        {/* Dims while new results load. */}
        <div
          aria-busy={isRefreshing}
          className={cn(
            'flex flex-col gap-4 rounded-xl border bg-card p-4',
            DIMMABLE_CLASS,
            isRefreshing && DIMMED_CLASS,
          )}
        >
          {hasItems ? (
            <ItemsResults items={itemsResponse.data} density={density} />
          ) : (
            <ItemsEmpty
              isFiltered={isFiltered}
              emptyTitle={emptyTitle}
              emptyDescription={emptyDescription}
              emptyAction={emptyAction}
              onClearFilters={clearAll}
            />
          )}
          <ListPagination page={page} size={pageSize} total={itemsResponse.totalResultNumber} />
        </div>
        {lastCopyItem ? (
          <EntryDeleteDialog
            key={lastCopyItem.id}
            entry={lastCopyItem.entry}
            isOpen={isLastCopyListed}
            isLastCopy
            isStaying
            onClose={dismissLastCopy}
          />
        ) : null}
      </div>
    </ItemsListContext>
  );
}

export default ItemsList;
