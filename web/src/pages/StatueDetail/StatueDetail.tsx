import { useState } from 'react';
import { Outlet, useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import BackLink from '@components/BackLink';
import EntryCollectionToggles from '@components/EntryCollectionToggles';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import EntryDetailColumns from '@components/EntryDetailColumns';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import StatueActions from './components/StatueActions';
import StatueSummary from './components/StatueSummary';
import type { loader } from './statueDetailLoader';

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// A statue's page, laid out like every entry's: Back, then images left and the summary and collections right
// (stacked on phones). Edit opens over it (its own page on phones).
function StatueDetail() {
  const childPage = useMobileChildPage();
  const { statue, collections, items } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // On phones Edit is its own page.
  if (childPage) return childPage;

  const summary = (
    <StatueSummary
      statue={statue}
      actions={
        <>
          <EntryCollectionToggles entryId={statue.id} collections={collections} items={items} />
          <StatueActions statueId={statue.id} statueName={statue.name} onDelete={() => setIsDeleteOpen(true)} />
        </>
      }
    />
  );

  return (
    <div className="flex flex-col gap-4">
      <BackLink fallbackTo={STATUES_PATHS.catalogue.BASE} />
      <EntryDetailColumns entry={statue} items={items} summary={summary} />
      <EntryDeleteDialog entry={statue} items={items} isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} />
      <Outlet />
    </div>
  );
}

export default StatueDetail;
