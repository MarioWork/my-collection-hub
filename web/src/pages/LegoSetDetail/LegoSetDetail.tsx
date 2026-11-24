import { Outlet, useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import BackLink from '@components/BackLink';
import EntryCollectionToggles from '@components/EntryCollectionToggles';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import EntryDetailColumns from '@components/EntryDetailColumns';
import { useEntryDeleteDialog } from '@hooks/useEntryDeleteDialog';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import LegoSetActions from './components/LegoSetActions';
import LegoSetSummary from './components/LegoSetSummary';
import type { loader } from './legoSetDetailLoader';

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// A Lego set's page, laid out like every entry's: Back, then images left and the summary and collections right
// (stacked on phones). Edit opens over it (its own page on phones).
function LegoSetDetail() {
  const childPage = useMobileChildPage();
  const { legoSet, collections, items } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const deleteDialog = useEntryDeleteDialog();

  // On phones Edit is its own page.
  if (childPage) return childPage;

  const summary = (
    <LegoSetSummary
      legoSet={legoSet}
      actions={
        <>
          <EntryCollectionToggles
            entryId={legoSet.id}
            collections={collections}
            items={items}
            onLastCopy={deleteDialog.openLastCopy}
          />
          <LegoSetActions legoSetId={legoSet.id} legoSetName={legoSet.name} onDelete={deleteDialog.openDelete} />
        </>
      }
    />
  );

  return (
    <div className="flex flex-col gap-4">
      <BackLink fallbackTo={LEGO_PATHS.entries.BASE} />
      <EntryDetailColumns entry={legoSet} items={items} summary={summary} onLastCopy={deleteDialog.openLastCopy} />
      <EntryDeleteDialog
        entry={legoSet}
        isOpen={deleteDialog.isOpen}
        isLastCopy={deleteDialog.isLastCopy}
        onClose={deleteDialog.close}
      />
      <Outlet />
    </div>
  );
}

export default LegoSetDetail;
