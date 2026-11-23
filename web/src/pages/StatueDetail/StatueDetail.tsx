import { useState } from 'react';
import { Outlet, useLoaderData } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryCollectionToggles from '@components/EntryCollectionToggles';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import EntryGallery from '@components/EntryGallery';
import EntryMemberships from '@components/EntryMemberships';
import { Button } from '@components/ui/button';
import { useGoBack } from '@hooks/useGoBack';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import StatueActions from './components/StatueActions';
import StatueSummary from './components/StatueSummary';
import type { loader } from './statueDetailLoader';

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// A statue's page, laid out like a funko's from the shared entry pieces: Back, then photos left and the summary and
// collections right (stacked on phones). Edit opens over it (its own page on phones).
function StatueDetail() {
  const childPage = useMobileChildPage();
  const { statue, collections, items } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const goBack = useGoBack(STATUES_PATHS.catalogue.BASE);

  // On phones Edit is its own page.
  if (childPage) return childPage;

  return (
    <div className="flex flex-col gap-4">
      <Button variant="outline" size="lg" className="self-start rounded-xl bg-card" onClick={goBack}>
        <ArrowLeft data-icon="inline-start" aria-hidden="true" />
        Back
      </Button>
      <div className="grid items-start gap-6 @3xl:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
        <EntryGallery entry={statue} />
        <div className="flex flex-col gap-4 @3xl:max-h-[calc(100dvh-9rem)]">
          <StatueSummary
            statue={statue}
            actions={
              <>
                <EntryCollectionToggles entryId={statue.id} collections={collections} items={items} />
                <StatueActions statueId={statue.id} statueName={statue.name} onDelete={() => setIsDeleteOpen(true)} />
              </>
            }
          />
          <EntryMemberships items={items} />
        </div>
      </div>
      <EntryDeleteDialog entry={statue} items={items} isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} />
      <Outlet />
    </div>
  );
}

export default StatueDetail;
