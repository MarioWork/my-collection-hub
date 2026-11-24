import { Outlet, useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import BackLink from '@components/BackLink';
import EntryCollectionToggles from '@components/EntryCollectionToggles';
import EntryDeleteDialog from '@components/EntryDeleteDialog';
import EntryDetailColumns from '@components/EntryDetailColumns';
import { useEntryDeleteDialog } from '@hooks/useEntryDeleteDialog';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import GameActions from './components/GameActions';
import GameSummary from './components/GameSummary';
import type { loader } from './gameDetailLoader';

const GAME_PATHS = sectionRoutesPaths(SectionUtil.GAMES);

// A game's page, laid out like every entry's: Back, then images left and the summary and collections right (stacked
// on phones). Edit opens over it (its own page on phones).
function GameDetail() {
  const childPage = useMobileChildPage();
  const { game, collections, items } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const deleteDialog = useEntryDeleteDialog();

  // On phones Edit is its own page.
  if (childPage) return childPage;

  const summary = (
    <GameSummary
      game={game}
      actions={
        <>
          <EntryCollectionToggles
            entry={game}
            collections={collections}
            items={items}
            onLastCopy={deleteDialog.openLastCopy}
          />
          <GameActions gameId={game.id} gameName={game.name} onDelete={deleteDialog.openDelete} />
        </>
      }
    />
  );

  return (
    <div className="flex flex-col gap-4">
      <BackLink fallbackTo={GAME_PATHS.entries.BASE} />
      <EntryDetailColumns entry={game} items={items} summary={summary} onLastCopy={deleteDialog.openLastCopy} />
      <EntryDeleteDialog
        entry={game}
        isOpen={deleteDialog.isOpen}
        isLastCopy={deleteDialog.isLastCopy}
        onClose={deleteDialog.close}
      />
      <Outlet />
    </div>
  );
}

export default GameDetail;
