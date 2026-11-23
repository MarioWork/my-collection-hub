import { useState } from 'react';
import { Outlet, useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import BackLink from '@components/BackLink';
import EntryCollectionToggles from '@components/EntryCollectionToggles';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import EntryDetailColumns from '@components/EntryDetailColumns';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import MediaActions from './components/MediaActions';
import MediaSummary from './components/MediaSummary';
import type { loader } from './mediaDetailLoader';

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

// A title's page, laid out like every entry's: Back, then images left and the summary and collections right (stacked
// on phones). Edit opens over it (its own page on phones).
function MediaDetail() {
  const childPage = useMobileChildPage();
  const { title, collections, items } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // On phones Edit is its own page.
  if (childPage) return childPage;

  const summary = (
    <MediaSummary
      mediaTitle={title}
      actions={
        <>
          <EntryCollectionToggles entryId={title.id} collections={collections} items={items} />
          <MediaActions titleId={title.id} titleName={title.name} onDelete={() => setIsDeleteOpen(true)} />
        </>
      }
    />
  );

  return (
    <div className="flex flex-col gap-4">
      <BackLink fallbackTo={MEDIA_PATHS.catalogue.BASE} />
      <EntryDetailColumns entry={title} items={items} summary={summary} />
      <EntryDeleteDialog entry={title} items={items} isOpen={isDeleteOpen} onClose={() => setIsDeleteOpen(false)} />
      <Outlet />
    </div>
  );
}

export default MediaDetail;
