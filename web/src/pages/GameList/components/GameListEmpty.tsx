import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EmptyState from '@components/EmptyState';
import LinkButton from '@components/LinkButton';
import { Button } from '@components/ui/button';

type Props = {
  isFiltered: boolean;
  onClearFilters: () => void;
};

const GAME_PATHS = sectionRoutesPaths(SectionUtil.GAMES);

// Nothing to show: none added yet, or none matches the search and filters.
function GameListEmpty({ isFiltered, onClearFilters }: Props) {
  if (isFiltered) {
    return (
      <EmptyState pose="notFound" title="No game matches" description="Try other words or fewer filters.">
        <Button variant="outline" onClick={onClearFilters}>
          Clear filters
        </Button>
      </EmptyState>
    );
  }

  return (
    <EmptyState pose="waiting" title="No games yet" description="Add the first one: only its name is needed.">
      <LinkButton to={GAME_PATHS.ADD}>Add game</LinkButton>
    </EmptyState>
  );
}

export default GameListEmpty;
