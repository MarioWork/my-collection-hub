import type { RouteObject } from 'react-router';
import type { SectionRoutesPaths } from '../routesUtils';

const collectionDialog = () => import('@components/CollectionDialog/CollectionDialog.route');

// A section's collections: the list, each collection's page, and their dialogs and actions.
export function collectionRoutes({ collections }: SectionRoutesPaths): RouteObject[] {
  return [
    {
      path: collections.BASE,
      lazy: () => import('@pages/CollectionList/CollectionList.route'),
      children: [
        { path: collections.ADD, lazy: collectionDialog },
        { path: collections.editInList(), lazy: collectionDialog },
      ],
    },
    {
      path: collections.detail(),
      lazy: () => import('@pages/CollectionDetail/CollectionDetail.route'),
      children: [
        // The edit dialog over the collection's own page (the list has its own, editInList).
        { path: collections.edit(), lazy: collectionDialog },
        {
          path: collections.editItem(),
          lazy: () => import('@components/EditItemSheet/EditItemSheet.route'),
        },
      ],
    },
    {
      path: collections.delete(),
      lazy: {
        action: async () => (await import('@pages/CollectionList/collectionListActions')).deleteCollectionAction,
      },
    },
    {
      path: collections.setDefault(),
      lazy: {
        action: async () => (await import('@pages/CollectionList/collectionListActions')).setDefaultCollectionAction,
      },
    },
    {
      path: collections.restoreItem(),
      lazy: {
        action: async () => (await import('@pages/CollectionDetail/collectionDetailActions')).restoreItemAction,
      },
    },
    {
      path: collections.moveItem(),
      lazy: { action: async () => (await import('@pages/CollectionDetail/collectionDetailActions')).moveItemAction },
    },
    {
      path: collections.deleteItem(),
      lazy: {
        action: async () => (await import('@pages/CollectionDetail/collectionDetailActions')).deleteItemAction,
      },
    },
  ];
}
