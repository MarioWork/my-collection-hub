import { Pencil, Trash2 } from 'lucide-react';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import IconButton from '@components/IconButton';
import LinkButton from '@components/LinkButton';

type Props = {
  titleId: number;
  titleName: string;
  onDelete: () => void;
};

const MEDIA_PATHS = sectionRoutesPaths(SectionUtil.MEDIA);

// Edit (its fields and images, over this page) and Delete (a confirm dialog).
function MediaActions({ titleId, titleName, onDelete }: Props) {
  return (
    <>
      <LinkButton
        to={MEDIA_PATHS.catalogue.edit(String(titleId))}
        variant="outline"
        size="icon"
        aria-label={`Edit ${titleName}`}
      >
        <Pencil aria-hidden="true" />
      </LinkButton>
      <IconButton aria-label={`Delete ${titleName}`} variant="ghost" onClick={onDelete}>
        <Trash2 aria-hidden="true" />
      </IconButton>
    </>
  );
}

export default MediaActions;
