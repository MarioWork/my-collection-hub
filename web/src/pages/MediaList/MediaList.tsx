import { useLoaderData } from 'react-router';
import { Clapperboard } from 'lucide-react';
import { EntryGridDensityUtil, SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import AddFab from '@components/AddFab';
import EmptyState from '@components/EmptyState';
import EntryCard from '@components/EntryCard';
import EntryGrid from '@components/EntryGrid';
import LinkButton from '@components/LinkButton';
import ListPagination from '@components/ListPagination';
import PageHeader from '@components/PageHeader';
import { Button } from '@components/ui/button';
import { useIsRefreshing } from '@hooks/useIsRefreshing';
import { cn } from '@utils/classNameUtils';
import { mediaTitleCardDetails } from '@utils/mediaUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS } from '@utils/motionUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import MediaListToolbar from './components/MediaListToolbar';
import { useMediaListParams } from './hooks/useMediaListParams';
import type { loader } from './mediaListLoader';

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

type EmptyProps = {
  isFiltered: boolean;
  onClearFilters: () => void;
};

// Nothing to show: none added yet, or none matches the search and filters.
function MediaListEmpty({ isFiltered, onClearFilters }: EmptyProps) {
  if (isFiltered) {
    return (
      <EmptyState pose="notFound" title="No title matches" description="Try other words or fewer filters.">
        <Button variant="outline" onClick={onClearFilters}>
          Clear filters
        </Button>
      </EmptyState>
    );
  }

  return (
    <EmptyState pose="waiting" title="No titles yet" description="Add the first one: only its name is needed.">
      <LinkButton to={MEDIA_PATHS.ADD}>Add title</LinkButton>
    </EmptyState>
  );
}

// The Media catalogue: search, a filter per field (category, collection, tag, type, format, platform), sort by name,
// date added or year, the titles as a photo grid, and pages.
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
        description={isFiltered ? `${total} matching` : `${total} in your catalogue`}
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
          <EntryGrid label="Titles" density={EntryGridDensityUtil.COMFORTABLE}>
            {titles.map((title) => (
              <li key={title.id}>
                <EntryCard
                  entry={title}
                  to={MEDIA_PATHS.catalogue.detail(String(title.id))}
                  details={mediaTitleCardDetails(title)}
                />
              </li>
            ))}
          </EntryGrid>
        )}
        <ListPagination page={page} size={pageSize} total={total} />
      </div>
      <AddFab to={MEDIA_PATHS.ADD} label="Add title" />
    </div>
  );
}

export default MediaList;
