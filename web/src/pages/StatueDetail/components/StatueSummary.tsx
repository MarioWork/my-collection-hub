import type { ReactNode } from 'react';
import type { StatueDetailApiModel } from '@app-types/models';
import EntrySummary from '@components/EntrySummary';
import SpecRow from '@components/SpecRow';
import { formatDateTime } from '@utils/dateUtils';
import { nameOrDash } from '@utils/summaryUtils';

type Props = {
  statue: StatueDetailApiModel;
  // Beside the name: the Owned / Wishlist icons, Edit and Delete.
  actions: ReactNode;
};

const TITLE_ID = 'statue-title';

// The statue at a glance: its name and the actions, then its category, maker, scale and when it was added.
function StatueSummary({ statue, actions }: Props) {
  return (
    <EntrySummary titleId={TITLE_ID} name={statue.name} actions={actions}>
      <SpecRow label="Category">{nameOrDash(statue.category)}</SpecRow>
      <SpecRow label="Maker">{nameOrDash(statue.maker)}</SpecRow>
      <SpecRow label="Scale">{nameOrDash(statue.scale)}</SpecRow>
      <SpecRow label="Added">{formatDateTime(statue.createdAt)}</SpecRow>
    </EntrySummary>
  );
}

export default StatueSummary;
