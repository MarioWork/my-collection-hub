import { Save } from 'lucide-react';
import FunkoFormError from '@components/FunkoFormError';
import EntryImage from '@components/EntryImage';
import SubmitButton from '@components/SubmitButton';
import type { PendingImage } from '@utils/pendingImageUtils';

type Props = {
  formId: string;
  mainImage: PendingImage | undefined;
  collectionNames: string[];
  isSubmitting: boolean;
  errorMessage?: string;
  existingFunkoId?: number;
};

// Every funko goes in the catalogue; the collections come on top of it.
const CATALOGUE_NAME = 'Catalogue';
const NO_IMAGE_ALT = 'New funko';
const THUMB_SIZES = '64px';

// What Save will do, and Save itself. A column beside the form on a computer, so it stays in view however long
// the form gets; on a phone the button sticks above the bottom bar and the summary is left out.
function AddSaveBar({ formId, mainImage, collectionNames, isSubmitting, errorMessage, existingFunkoId }: Props) {
  const destination = [CATALOGUE_NAME, ...collectionNames].join(', ');

  return (
    // `contents` on a phone: the button's sticky box then spans the whole form, not just this column.
    <div className="contents lg:sticky lg:top-4 lg:flex lg:flex-col lg:gap-3 lg:rounded-xl lg:border lg:bg-card lg:p-4">
      <div className="hidden gap-3 lg:flex">
        {mainImage ? (
          <img src={mainImage.previewUrl} alt="" className="aspect-3/4 w-16 shrink-0 rounded-md object-cover" />
        ) : (
          <EntryImage
            image={null}
            alt={NO_IMAGE_ALT}
            sizes={THUMB_SIZES}
            className="aspect-3/4 w-16 shrink-0 rounded-md"
          />
        )}
        <dl className="flex min-w-0 flex-col gap-0.5 text-sm">
          <dt className="text-muted-foreground">Saving to</dt>
          <dd className="font-medium">{destination}</dd>
        </dl>
      </div>
      {errorMessage ? <FunkoFormError message={errorMessage} existingFunkoId={existingFunkoId} /> : null}
      <div className="sticky bottom-[calc(var(--bottom-nav-height,0px)+env(safe-area-inset-bottom))] -mx-4 border-t bg-background p-4 lg:static lg:m-0 lg:border-0 lg:bg-transparent lg:p-0">
        <SubmitButton
          form={formId}
          isSubmitting={isSubmitting}
          className="w-full"
          icon={<Save data-icon="inline-start" aria-hidden="true" />}
        >
          Save funko
        </SubmitButton>
      </div>
    </div>
  );
}

export default AddSaveBar;
