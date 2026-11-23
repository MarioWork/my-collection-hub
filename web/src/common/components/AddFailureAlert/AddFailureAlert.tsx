import type { ApiError } from '@app-types/models';
import InlineAlert from '@components/InlineAlert';
import TextLink from '@components/TextLink';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';

type Props = {
  // The failed save's error, or undefined while there is none.
  failure: ApiError | undefined;
  // The page of the entry the error points at (`existingId`): the duplicate, or the entry saved without some of its
  // collections.
  existingEntryPath: (entryId: string) => string;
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

// Why an Add form's save failed, with "Open it" when the error names an entry that already exists.
function AddFailureAlert({ failure, existingEntryPath }: Props) {
  if (!failure) return null;

  const hasExisting = failure.existingId !== undefined;

  return (
    <InlineAlert tone="error">
      {failure.message ?? GENERIC_WRITE_ERROR}
      {hasExisting ? <OpenExistingLink to={existingEntryPath(String(failure.existingId))} /> : null}
    </InlineAlert>
  );
}

export default AddFailureAlert;
