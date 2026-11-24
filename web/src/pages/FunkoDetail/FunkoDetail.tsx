import { Outlet, useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import { FUNKO_ROUTES_PATHS } from '@application/routes/routesUtils';
import BackLink from '@components/BackLink';
import EntryCollectionToggles from '@components/EntryCollectionToggles';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import EntryDetailColumns from '@components/EntryDetailColumns';
import { useEntryDeleteDialog } from '@hooks/useEntryDeleteDialog';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import FunkoActionsMenu from './components/FunkoActionsMenu';
import { FunkoLastCopyContext } from './FunkoLastCopyContext';
import FunkoSummary from './components/FunkoSummary';
import type { loader } from './funkoDetailLoader';

// Just a Back button (a tile, like the sections) on top; the name, its actions and the facts live in the summary tile.
// Two panes from the `@3xl` container width: images left, summary and collections right. Stacked on phones.
function FunkoDetail() {
  const childPage = useMobileChildPage();
  const { funko, collections, items } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const deleteDialog = useEntryDeleteDialog();

  // On phones Edit is its own page.
  if (childPage) return childPage;

  const summary = (
    <FunkoLastCopyContext value={deleteDialog.openLastCopy}>
      <FunkoSummary
        funko={funko}
        actions={
          <>
            <EntryCollectionToggles
              entryId={funko.id}
              collections={collections}
              items={items}
              onLastCopy={deleteDialog.openLastCopy}
            />
            <FunkoActionsMenu
              funko={funko}
              collections={collections}
              items={items}
              onDelete={deleteDialog.openDelete}
            />
          </>
        }
      />
    </FunkoLastCopyContext>
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Back to wherever the funko was opened from (a collection, Search, Home); the Funkos list for a shared link. */}
      <BackLink fallbackTo={FUNKO_ROUTES_PATHS.BASE} />
      <EntryDetailColumns entry={funko} items={items} summary={summary} onLastCopy={deleteDialog.openLastCopy} />
      <EntryDeleteDialog
        entry={funko}
        isOpen={deleteDialog.isOpen}
        isLastCopy={deleteDialog.isLastCopy}
        onClose={deleteDialog.close}
      />
      <Outlet />
    </div>
  );
}

export default FunkoDetail;
