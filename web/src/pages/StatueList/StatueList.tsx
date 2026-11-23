import { useLoaderData } from 'react-router';
import { Trophy } from 'lucide-react';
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
import { DIMMABLE_CLASS, DIMMED_CLASS } from '@utils/motionUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import StatueListToolbar from './components/StatueListToolbar';
import { useStatueListParams } from './hooks/useStatueListParams';
import type { loader } from './statueListLoader';

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

type EmptyProps = {
  isFiltered: boolean;
  onClearFilters: () => void;
};

// Nothing to show: none added yet, or none matches the search and filters.
function StatueListEmpty({ isFiltered, onClearFilters }: EmptyProps) {
  if (isFiltered) {
    return (
      <EmptyState pose="notFound" title="No statue matches" description="Try other words or fewer filters.">
        <Button variant="outline" onClick={onClearFilters}>
          Clear filters
        </Button>
      </EmptyState>
    );
  }

  return (
    <EmptyState pose="waiting" title="No statues yet" description="Add the first one: only its name is needed.">
      <LinkButton to={STATUES_PATHS.ADD}>Add statue</LinkButton>
    </EmptyState>
  );
}

// The Statues catalogue: search, a filter per field (category, collection, tag, maker, scale), sort by name or date
// added, the statues as a photo grid, and pages.
function StatueList() {
  const { statuesResponse, page, pageSize } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { isFiltered, clearFilters } = useStatueListParams();
  const isRefreshing = useIsRefreshing();
  const statues = statuesResponse.data;
  const total = statuesResponse.totalResultNumber;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.STATUES]}
        title="Statues"
        description={isFiltered ? `${total} matching` : `${total} in your catalogue`}
        actions={
          <LinkButton to={STATUES_PATHS.ADD} aria-label="New statue">
            <Trophy data-icon="inline-start" aria-hidden="true" />
            New
          </LinkButton>
        }
      >
        <StatueListToolbar />
      </PageHeader>
      <div
        aria-busy={isRefreshing}
        className={cn(
          'flex flex-col gap-4 rounded-xl border bg-card p-4',
          DIMMABLE_CLASS,
          isRefreshing && DIMMED_CLASS,
        )}
      >
        {statues.length === 0 ? (
          <StatueListEmpty isFiltered={isFiltered} onClearFilters={clearFilters} />
        ) : (
          <EntryGrid label="Statues" density={EntryGridDensityUtil.COMFORTABLE}>
            {statues.map((statue) => (
              <li key={statue.id}>
                <EntryCard
                  entry={statue}
                  to={STATUES_PATHS.catalogue.detail(String(statue.id))}
                  details={[statue.maker?.name, statue.scale?.name]}
                />
              </li>
            ))}
          </EntryGrid>
        )}
        <ListPagination page={page} size={pageSize} total={total} />
      </div>
      <AddFab to={STATUES_PATHS.ADD} label="Add statue" />
    </div>
  );
}

export default StatueList;
