import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EmptyState from '@components/EmptyState';
import LinkButton from '@components/LinkButton';
import { Button } from '@components/ui/button';

type Props = {
  isFiltered: boolean;
  onClearFilters: () => void;
};

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

// Nothing to show: none added yet, or none matches the search and filters.
function StatueListEmpty({ isFiltered, onClearFilters }: Props) {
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

export default StatueListEmpty;
