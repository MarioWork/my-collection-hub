import { useLoaderData } from 'react-router';
import { Blocks } from 'lucide-react';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import AddFab from '@components/AddFab';
import EntryResultsGrid from '@components/EntryResultsGrid';
import LinkButton from '@components/LinkButton';
import ListPagination from '@components/ListPagination';
import PageHeader from '@components/PageHeader';
import { useIsRefreshing } from '@hooks/useIsRefreshing';
import { cn } from '@utils/classNameUtils';
import { legoSetCardDetails } from '@utils/legoSetUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS } from '@utils/motionUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import LegoSetListEmpty from './components/LegoSetListEmpty';
import LegoSetListToolbar from './components/LegoSetListToolbar';
import { useLegoSetListParams } from './hooks/useLegoSetListParams';
import type { loader } from './legoSetListLoader';

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// The Lego list (sets): search, a filter per field (theme, collection, tag), sort by name, date added, set number or
// year, the sets as an image grid, and pages.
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
        description={isFiltered ? `${total} matching` : `${total} in your collections`}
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
          <EntryResultsGrid
            label="Sets"
            entries={legoSets}
            pathOf={(legoSet) => LEGO_PATHS.entries.detail(String(legoSet.id))}
            detailsOf={legoSetCardDetails}
          />
        )}
        <ListPagination page={page} size={pageSize} total={total} />
      </div>
      <AddFab to={LEGO_PATHS.ADD} label="Add set" />
    </div>
  );
}

export default LegoSetList;
