import { Package } from 'lucide-react';
import { FUNKO_SECTION_PATHS } from '@application/routes/routesUtils';
import EmptyState from '@components/EmptyState';
import LinkButton from '@components/LinkButton';
import { Button } from '@components/ui/button';

type Props = {
  isFiltered: boolean;
  onClearFilters: () => void;
};

const EMPTY_TITLE = 'No funkos yet';
const EMPTY_DESCRIPTION = 'Type the first one in.';

// Two empty states that must not look alike: a fresh catalogue, and a search that found nothing.
function FunkoListEmpty({ isFiltered, onClearFilters }: Props) {
  if (isFiltered) {
    return (
      <EmptyState
        pose="notFound"
        title="Nothing matches"
        description={
          <>
            Nothing matches these filters or words.
            <br />
            Try fewer filters or another word.
          </>
        }
      >
        <Button variant="outline" onClick={onClearFilters}>
          Clear filters
        </Button>
      </EmptyState>
    );
  }

  return (
    <EmptyState pose="waiting" title={EMPTY_TITLE} description={EMPTY_DESCRIPTION}>
      <LinkButton to={FUNKO_SECTION_PATHS.ADD} aria-label="New funko">
        <Package data-icon="inline-start" aria-hidden="true" />
        New
      </LinkButton>
    </EmptyState>
  );
}

export default FunkoListEmpty;
