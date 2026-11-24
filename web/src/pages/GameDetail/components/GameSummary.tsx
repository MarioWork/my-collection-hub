import type { ReactNode } from 'react';
import type { GameDetailApiModel } from '@app-types/models';
import { GAME_FORMAT_LABELS } from '@app-types/utility';
import EntrySummary from '@components/EntrySummary';
import SpecRow from '@components/SpecRow';
import { formatDateTime } from '@utils/dateUtils';
import { labelOrDash, nameOrDash, NOT_SET } from '@utils/summaryUtils';

type Props = {
  game: GameDetailApiModel;
  // Beside the name: the Owned / Wishlist icons, Edit and Delete.
  actions: ReactNode;
};

const TITLE_ID = 'game-title';

// The game at a glance: its name and the actions, then its genre, platform, format, year and when it was added.
function GameSummary({ game, actions }: Props) {
  return (
    <EntrySummary titleId={TITLE_ID} name={game.name} actions={actions}>
      <SpecRow label="Genre">{nameOrDash(game.category)}</SpecRow>
      <SpecRow label="Platform">{nameOrDash(game.platform)}</SpecRow>
      <SpecRow label="Format">{labelOrDash(game.format, GAME_FORMAT_LABELS)}</SpecRow>
      <SpecRow label="Year">{game.year ?? NOT_SET}</SpecRow>
      <SpecRow label="Added">{formatDateTime(game.createdAt)}</SpecRow>
    </EntrySummary>
  );
}

export default GameSummary;
