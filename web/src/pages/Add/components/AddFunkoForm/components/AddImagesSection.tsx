import ImagePicker from '@components/ImagePicker';
import { PAGE_ICONS } from '@utils/navigationUtils';
import { FieldError } from '@components/ui/field';
import type { usePendingImages } from '../hooks/usePendingImages';
import FormSection from './FormSection';

type Props = {
  pendingImages: ReturnType<typeof usePendingImages>;
  isSubmitting: boolean;
  isMissingImages: boolean;
};

const SECTION_ID = 'add-images';
const IMAGES_REQUIRED_MESSAGE = 'Add at least one image';
const ERROR_ID = `${SECTION_ID}-error`;

// First on the page: the image is what the grid shows. At least one, sent with Save.
function AddImagesSection({ pendingImages, isSubmitting, isMissingImages }: Props) {
  return (
    <FormSection
      id={SECTION_ID}
      icon={PAGE_ICONS.IMAGES}
      title="Images"
      description="At least one. The main one is what the grid shows; the star makes another one main."
    >
      <ImagePicker
        images={pendingImages.images}
        isDisabled={isSubmitting}
        onAdd={pendingImages.add}
        onRemove={pendingImages.remove}
        onMakeMain={pendingImages.makeMain}
        errorId={isMissingImages ? ERROR_ID : undefined}
      />
      {isMissingImages ? <FieldError id={ERROR_ID}>{IMAGES_REQUIRED_MESSAGE}</FieldError> : null}
    </FormSection>
  );
}

export default AddImagesSection;
