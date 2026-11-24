import { useLoaderData } from 'react-router';
import { Trophy } from 'lucide-react';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import AddFab from '@components/AddFab';
import EntryResultsGrid from '@components/EntryResultsGrid';
import LinkButton from '@components/LinkButton';
import ListPagination from '@components/ListPagination';
import PageHeader from '@components/PageHeader';
import { useIsRefreshing } from '@hooks/useIsRefreshing';
import { cn } from '@utils/classNameUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS } from '@utils/motionUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import { statueCardDetails } from '@utils/statueUtils';
import StatueListEmpty from './components/StatueListEmpty';
import StatueListToolbar from './components/StatueListToolbar';
import { useStatueListParams } from './hooks/useStatueListParams';
import type { loader } from './statueListLoader';

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// The Statues list: search, a filter per field (category, collection, maker, scale, tag, images), the shared
// sorts (best match, name, date added, category), the statues as an image grid, and pages.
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
        description={isFiltered ? `${total} matching` : `${total} in your collections`}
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
          <EntryResultsGrid
            label="Statues"
            entries={statues}
            pathOf={(statue) => STATUES_PATHS.entries.detail(String(statue.id))}
            detailsOf={statueCardDetails}
          />
        )}
        <ListPagination page={page} size={pageSize} total={total} />
      </div>
      <AddFab to={STATUES_PATHS.ADD} label="Add statue" />
    </div>
  );
}

export default StatueList;
