import type { ApiError } from '@app-types/models';
import InlineAlert from '@components/InlineAlert';
import TextLink from '@components/TextLink';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';

type Props = {
  // The failed save's error, or undefined while there is none.
  failure: ApiError | undefined;
  // The page of the entry the error points at (`existingId`): the duplicate, or the entry saved without some of its
  // collections. Without it, the alert has no link.
  existingEntryPath?: (entryId: string) => string;
  className?: string;
};

type OpenExistingLinkProps = {
  to: string;
};

function OpenExistingLink({ to }: OpenExistingLinkProps) {
  return (
    <>
      {' '}
      <TextLink to={to}>Open it</TextLink>
    </>
  );
}

// Why an entry form's save failed, with "Open it" when the error names an entry that already exists.
function SaveFailureAlert({ failure, existingEntryPath, className }: Props) {
  if (!failure) return null;

  const existingPath =
    existingEntryPath && failure.existingId !== undefined ? existingEntryPath(String(failure.existingId)) : undefined;

  return (
    <InlineAlert tone="error" className={className}>
      {failure.message ?? GENERIC_WRITE_ERROR}
      {existingPath ? <OpenExistingLink to={existingPath} /> : null}
    </InlineAlert>
  );
}

export default SaveFailureAlert;
