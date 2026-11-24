import { useFetcher } from 'react-router';
import type { CollectionApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil } from '@app-types/utility';
import InlineAlert from '@components/InlineAlert';
import { Field, FieldDescription, FieldLabel } from '@components/ui/field';
import { useActionToast } from '@hooks/useActionToast';
import { useSectionPaths } from '@hooks/useSectionPaths';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';
import DefaultCollectionSelect from './DefaultCollectionSelect';

type Props = {
  collections: CollectionApiModel[];
};

const SELECT_ID = 'default-collection';
const DESCRIPTION_ID = 'default-collection-description';

// "New entries go into": the section's default collection, ticked to start with on its Add page (others can still
// be ticked there). Saved on the server, which keeps exactly one default per section.
function DefaultCollectionField({ collections }: Props) {
  const sectionPaths = useSectionPaths();
  const fetcher = useFetcher<JSONResponseUtil>();
  const current = collections.find((collection) => collection.isDefault);
  const isBusy = fetcher.state !== 'idle';
  const failure = fetcher.data?.success === false ? fetcher.data.error : undefined;

  const makeDefault = (collectionId: string) =>
    void fetcher.submit(null, {
      method: HttpVerbsUtil.POST,
      action: sectionPaths.collections.setDefault(collectionId),
    });

  useActionToast(fetcher, { successMessage: 'Default collection changed' });

  return (
    <Field>
      <FieldLabel htmlFor={SELECT_ID}>New entries go into</FieldLabel>
      <DefaultCollectionSelect
        id={SELECT_ID}
        descriptionId={DESCRIPTION_ID}
        collections={collections}
        currentId={current?.id}
        isBusy={isBusy}
        onChange={makeDefault}
      />
      <FieldDescription id={DESCRIPTION_ID}>
        Ticked on the Add page to start with; others can still be ticked. The overview counts this one. Saved on the
        server, so every device agrees.
      </FieldDescription>
      {failure ? <InlineAlert tone="error">{failure.message ?? GENERIC_WRITE_ERROR}</InlineAlert> : null}
    </Field>
  );
}

export default DefaultCollectionField;
