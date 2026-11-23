import type { ReactNode } from 'react';
import type { LegoSetDetailApiModel } from '@app-types/models';
import EntrySummary from '@components/EntrySummary';
import SpecRow from '@components/SpecRow';
import { formatDateTime } from '@utils/dateUtils';
import { nameOrDash, NOT_SET } from '@utils/summaryUtils';
import { formatPieceCount } from '../legoSetDetailUtils';

type Props = {
  legoSet: LegoSetDetailApiModel;
  // Beside the name: the Owned / Wishlist icons, Edit and Delete.
  actions: ReactNode;
};

const TITLE_ID = 'lego-set-title';

// The set at a glance: its name and the actions, then its theme, set number, pieces, year and when it was added.
function LegoSetSummary({ legoSet, actions }: Props) {
  return (
    <EntrySummary titleId={TITLE_ID} name={legoSet.name} actions={actions}>
      <SpecRow label="Theme">{nameOrDash(legoSet.category)}</SpecRow>
      <SpecRow label="Set number">{legoSet.setNumber ?? NOT_SET}</SpecRow>
      <SpecRow label="Pieces">{formatPieceCount(legoSet.pieceCount) ?? NOT_SET}</SpecRow>
      <SpecRow label="Year">{legoSet.year ?? NOT_SET}</SpecRow>
      <SpecRow label="Added">{formatDateTime(legoSet.createdAt)}</SpecRow>
    </EntrySummary>
  );
}

export default LegoSetSummary;
