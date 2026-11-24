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
import { gameCardDetails } from '@utils/gameUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS } from '@utils/motionUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import GameListEmpty from './components/GameListEmpty';
import GameListToolbar from './components/GameListToolbar';
import { useGameListParams } from './hooks/useGameListParams';
import type { loader } from './gameListLoader';

const GAME_PATHS = sectionRoutesPaths(SectionUtil.GAMES);

// The Game list (games): search, a filter per field (genre, collection, tag, format, platform), sort by name, date
// added or year, the games as an image grid, and pages.
function GameList() {
  const { gamesResponse, page, pageSize } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { isFiltered, clearFilters } = useGameListParams();
  const isRefreshing = useIsRefreshing();
  const games = gamesResponse.data;
  const total = gamesResponse.totalResultNumber;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.GAMES]}
        title="Games"
        description={isFiltered ? `${total} matching` : `${total} in your collections`}
        actions={
          <LinkButton to={GAME_PATHS.ADD} aria-label="New game">
            <Clapperboard data-icon="inline-start" aria-hidden="true" />
            New
          </LinkButton>
        }
      >
        <GameListToolbar />
      </PageHeader>
      <div
        aria-busy={isRefreshing}
        className={cn(
          'flex flex-col gap-4 rounded-xl border bg-card p-4',
          DIMMABLE_CLASS,
          isRefreshing && DIMMED_CLASS,
        )}
      >
        {games.length === 0 ? (
          <GameListEmpty isFiltered={isFiltered} onClearFilters={clearFilters} />
        ) : (
          <EntryResultsGrid
            label="Games"
            entries={games}
            pathOf={(game) => GAME_PATHS.entries.detail(String(game.id))}
            detailsOf={gameCardDetails}
          />
        )}
        <ListPagination page={page} size={pageSize} total={total} />
      </div>
      <AddFab to={GAME_PATHS.ADD} label="Add game" />
    </div>
  );
}

export default GameList;
