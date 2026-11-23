import { useLoaderData } from 'react-router';
import { Blocks } from 'lucide-react';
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
import { legoSetCardDetails } from '@utils/legoSetUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS } from '@utils/motionUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import LegoSetListToolbar from './components/LegoSetListToolbar';
import { useLegoSetListParams } from './hooks/useLegoSetListParams';
import type { loader } from './legoSetListLoader';

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

type EmptyProps = {
  isFiltered: boolean;
  onClearFilters: () => void;
};

// Nothing to show: none added yet, or none matches the search and filters.
function LegoSetListEmpty({ isFiltered, onClearFilters }: EmptyProps) {
  if (isFiltered) {
    return (
      <EmptyState pose="notFound" title="No set matches" description="Try other words or fewer filters.">
        <Button variant="outline" onClick={onClearFilters}>
          Clear filters
        </Button>
      </EmptyState>
    );
  }

  return (
    <EmptyState pose="waiting" title="No sets yet" description="Add the first one: only its name is needed.">
      <LinkButton to={LEGO_PATHS.ADD}>Add set</LinkButton>
    </EmptyState>
  );
}

// The Lego catalogue: search, a filter per field (theme, collection, tag), sort by name, date added, set number or
// year, the sets as a photo grid, and pages.
function LegoSetList() {
  const { legoSetsResponse, page, pageSize } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { isFiltered, clearFilters } = useLegoSetListParams();
  const isRefreshing = useIsRefreshing();
  const legoSets = legoSetsResponse.data;
  const total = legoSetsResponse.totalResultNumber;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.LEGO]}
        title="Sets"
        description={isFiltered ? `${total} matching` : `${total} in your catalogue`}
        actions={
          <LinkButton to={LEGO_PATHS.ADD} aria-label="New set">
            <Blocks data-icon="inline-start" aria-hidden="true" />
            New
          </LinkButton>
        }
      >
        <LegoSetListToolbar />
      </PageHeader>
      <div
        aria-busy={isRefreshing}
        className={cn(
          'flex flex-col gap-4 rounded-xl border bg-card p-4',
          DIMMABLE_CLASS,
          isRefreshing && DIMMED_CLASS,
        )}
      >
        {legoSets.length === 0 ? (
          <LegoSetListEmpty isFiltered={isFiltered} onClearFilters={clearFilters} />
        ) : (
          <EntryGrid label="Sets" density={EntryGridDensityUtil.COMFORTABLE}>
            {legoSets.map((legoSet) => (
              <li key={legoSet.id}>
                <EntryCard
                  entry={legoSet}
                  to={LEGO_PATHS.catalogue.detail(String(legoSet.id))}
                  details={legoSetCardDetails(legoSet)}
                />
              </li>
            ))}
          </EntryGrid>
        )}
        <ListPagination page={page} size={pageSize} total={total} />
      </div>
      <AddFab to={LEGO_PATHS.ADD} label="Add set" />
    </div>
  );
}

export default LegoSetList;
