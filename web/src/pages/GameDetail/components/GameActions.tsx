import { Pencil, Trash2 } from 'lucide-react';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryExportMenu from '@components/EntryExportMenu';
import IconButton from '@components/IconButton';
import LinkButton from '@components/LinkButton';

type Props = {
  gameId: number;
  gameName: string;
  onDelete: () => void;
};

const GAME_PATHS = sectionRoutesPaths(SectionUtil.GAMES);

// Edit (its fields and images, over this page), Export (spreadsheet, CSV or JSON) and Delete (a confirm dialog).
function GameActions({ gameId, gameName, onDelete }: Props) {
  return (
    <>
      <LinkButton
        to={GAME_PATHS.entries.edit(String(gameId))}
        variant="outline"
        size="icon"
        aria-label={`Edit ${gameName}`}
      >
        <Pencil aria-hidden="true" />
      </LinkButton>
      <EntryExportMenu section={SectionUtil.GAMES} entryId={gameId} entryName={gameName} />
      <IconButton aria-label={`Delete ${gameName}`} variant="ghost" onClick={onDelete}>
        <Trash2 aria-hidden="true" />
      </IconButton>
    </>
  );
}

export default GameActions;
