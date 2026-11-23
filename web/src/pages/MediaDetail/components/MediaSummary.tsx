import type { ReactNode } from 'react';
import type { MediaTitleDetailApiModel } from '@app-types/models';
import { MEDIA_FORMAT_LABELS, MEDIA_TYPE_LABELS } from '@app-types/utility';
import EntrySummary from '@components/EntrySummary';
import SpecRow from '@components/SpecRow';
import { formatDateTime } from '@utils/dateUtils';
import { labelOrDash, nameOrDash, NOT_SET } from '@utils/summaryUtils';

type Props = {
  mediaTitle: MediaTitleDetailApiModel;
  // Beside the name: the Owned / Wishlist icons, Edit and Delete.
  actions: ReactNode;
};

const TITLE_ID = 'media-title';

// The title at a glance: its name and the actions, then its category, type, format, platform, year and when it was
// added.
function MediaSummary({ mediaTitle, actions }: Props) {
  return (
    <EntrySummary titleId={TITLE_ID} name={mediaTitle.name} actions={actions}>
      <SpecRow label="Category">{nameOrDash(mediaTitle.category)}</SpecRow>
      <SpecRow label="Media type">{labelOrDash(mediaTitle.type, MEDIA_TYPE_LABELS)}</SpecRow>
      <SpecRow label="Format">{labelOrDash(mediaTitle.format, MEDIA_FORMAT_LABELS)}</SpecRow>
      <SpecRow label="Platform">{nameOrDash(mediaTitle.platform)}</SpecRow>
      <SpecRow label="Year">{mediaTitle.year ?? NOT_SET}</SpecRow>
      <SpecRow label="Added">{formatDateTime(mediaTitle.createdAt)}</SpecRow>
    </EntrySummary>
  );
}

export default MediaSummary;
