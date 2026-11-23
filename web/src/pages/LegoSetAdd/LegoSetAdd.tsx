import { useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { useFetcher, useLoaderData } from 'react-router';
import type { CollectionId } from '@app-types/models';
import { HttpVerbsUtil, SectionUtil, type JSONResponseUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import CollectionChecklist from '@components/CollectionChecklist';
import InlineAlert from '@components/InlineAlert';
import LegoSetFormFields from '@components/LegoSetFormFields';
import {
  getInitialLegoSetValues,
  legoSetFormSchema,
  toLegoSetPayload,
} from '@components/LegoSetFormFields/legoSetFormUtils';
import PageHeader from '@components/PageHeader';
import SubmitButton from '@components/SubmitButton';
import TextLink from '@components/TextLink';
import { useFormCompat } from '@hooks/useFormCompat';
import { GENERIC_WRITE_ERROR } from '@utils/errorMessageUtils';
import { createFormData } from '@utils/formDataUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import type { loader } from './legoSetAddLoader';

const FORM_ID = 'add-lego-set';
// The form's accessible name (a form landmark needs one).
const FORM_LABEL = 'New set';
const COLLECTION_ID_PREFIX = `${FORM_ID}-collection`;
const LEGO_PATHS = sectionRoutesPaths(SectionUtil.LEGO);

// Add a set: its name (the one required field), theme, set number, pieces and year, and which collections it goes
// in. Saving opens its page, where photos are added. A set number another set has is refused with a link to that set.
function LegoSetAdd() {
  const { options, collections } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const fetcher = useFetcher<JSONResponseUtil>();
  const defaultIds = collections.filter((collection) => collection.isDefault).map((collection) => collection.id);
  const [collectionIds, setCollectionIds] = useState<CollectionId[]>(defaultIds);
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialLegoSetValues(null),
    resolver: yupResolver(legoSetFormSchema),
  });
  const isSubmitting = fetcher.state !== 'idle';
  const failure = fetcher.data?.success === false ? fetcher.data.error : undefined;

  const onSubmit = handleSubmit((values) => {
    void fetcher.submit(createFormData({ legoSet: toLegoSetPayload(values), collectionIds }), {
      method: HttpVerbsUtil.POST,
    });
  });

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.LEGO]}
        title="Add set"
        description="Only the name is needed; the rest can wait."
        backTo={LEGO_PATHS.catalogue.BASE}
        backLabel="Sets"
      />
      <form
        id={FORM_ID}
        aria-label={FORM_LABEL}
        onSubmit={(event) => void onSubmit(event)}
        noValidate
        className="flex flex-col gap-6 rounded-xl border bg-card p-4"
      >
        <LegoSetFormFields control={control} idPrefix={FORM_ID} options={options} />
        <CollectionChecklist
          collections={collections}
          checkedIds={collectionIds}
          onChange={setCollectionIds}
          idPrefix={COLLECTION_ID_PREFIX}
        />
        {failure ? (
          <InlineAlert tone="error">
            {failure.message ?? GENERIC_WRITE_ERROR}
            {failure.existingId ? (
              <>
                {' '}
                <TextLink to={LEGO_PATHS.catalogue.detail(String(failure.existingId))}>Open it</TextLink>
              </>
            ) : null}
          </InlineAlert>
        ) : null}
        <SubmitButton isSubmitting={isSubmitting} className="self-end">
          Save set
        </SubmitButton>
      </form>
    </div>
  );
}

export default LegoSetAdd;
