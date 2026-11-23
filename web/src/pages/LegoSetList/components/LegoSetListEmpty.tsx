import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EmptyState from '@components/EmptyState';
import LinkButton from '@components/LinkButton';
import { Button } from '@components/ui/button';

type Props = {
  isFiltered: boolean;
  onClearFilters: () => void;
};

const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// Nothing to show: none added yet, or none matches the search and filters.
function LegoSetListEmpty({ isFiltered, onClearFilters }: Props) {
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

export default LegoSetListEmpty;
