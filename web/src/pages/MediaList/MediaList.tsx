import { useLoaderData } from 'react-router';
import { Clapperboard } from 'lucide-react';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import AddFab from '@components/AddFab';
import EntryResultsGrid from '@components/EntryResultsGrid';
import LinkButton from '@components/LinkButton';
import ListPagination from '@components/ListPagination';
import PageHeader from '@components/PageHeader';
import { useIsRefreshing } from '@hooks/useIsRefreshing';
import { cn } from '@utils/classNameUtils';
import { mediaTitleCardDetails } from '@utils/mediaUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS } from '@utils/motionUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import MediaListEmpty from './components/MediaListEmpty';
import MediaListToolbar from './components/MediaListToolbar';
import { useMediaListParams } from './hooks/useMediaListParams';
import type { loader } from './mediaListLoader';

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

// The Media list (titles): search, a filter per field (category, collection, tag, type, format, platform), sort by name,
// date added or year, the titles as an image grid, and pages.
function MediaList() {
  const { titlesResponse, page, pageSize } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { isFiltered, clearFilters } = useMediaListParams();
  const isRefreshing = useIsRefreshing();
  const titles = titlesResponse.data;
  const total = titlesResponse.totalResultNumber;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.MEDIA]}
        title="Titles"
        description={isFiltered ? `${total} matching` : `${total} in your collections`}
        actions={
          <LinkButton to={MEDIA_PATHS.ADD} aria-label="New title">
            <Clapperboard data-icon="inline-start" aria-hidden="true" />
            New
          </LinkButton>
        }
      >
        <MediaListToolbar />
      </PageHeader>
      <div
        aria-busy={isRefreshing}
        className={cn(
          'flex flex-col gap-4 rounded-xl border bg-card p-4',
          DIMMABLE_CLASS,
          isRefreshing && DIMMED_CLASS,
        )}
      >
        {titles.length === 0 ? (
          <MediaListEmpty isFiltered={isFiltered} onClearFilters={clearFilters} />
        ) : (
          <EntryResultsGrid
            label="Titles"
            entries={titles}
            pathOf={(title) => MEDIA_PATHS.entries.detail(String(title.id))}
            detailsOf={mediaTitleCardDetails}
          />
        )}
        <ListPagination page={page} size={pageSize} total={total} />
      </div>
      <AddFab to={MEDIA_PATHS.ADD} label="Add title" />
    </div>
  );
}

export default MediaList;
