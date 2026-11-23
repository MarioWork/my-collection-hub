import { useState } from 'react';
import { Outlet, useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import BackLink from '@components/BackLink';
import EntryCollectionToggles from '@components/EntryCollectionToggles';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import EntryGallery from '@components/EntryGallery';
import EntryMemberships from '@components/EntryMemberships';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import MediaActions from './components/MediaActions';
import MediaSummary from './components/MediaSummary';
import type { loader } from './mediaDetailLoader';

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

// A title's page, laid out like a funko's from the shared entry pieces: Back, then photos left and the summary and
// collections right (stacked on phones). Edit opens over it (its own page on phones).
function MediaDetail() {
  const childPage = useMobileChildPage();
  const { title, collections, items } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // On phones Edit is its own page.
  if (childPage) return childPage;

  return (
    <div className="flex flex-col gap-4">
      <BackLink fallbackTo={MEDIA_PATHS.catalogue.BASE} />
      <div className="grid items-start gap-6 @3xl:grid-cols-[minmax(0,480px)_minmax(0,1fr)]">
        <EntryGallery entry={title} />
        <div className="flex flex-col gap-4 @3xl:max-h-[calc(100dvh-9rem)]">
          <MediaSummary
            mediaTitle={title}
            actions={
              <>
                <EntryCollectionToggles entryId={title.id} collections={collections} items={items} />
                <MediaActions titleId={title.id} titleName={title.name} onDelete={() => setIsDeleteOpen(true)} />
              </>
            }
          />
          <EntryMemberships items={items} />
        </div>
      </div>
      <EntryDeleteDialog entry={title} items={items} isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} />
      <Outlet />
    </div>
  );
}

export default MediaDetail;
