import type { FunkoFields } from '@services/funkoService/funkoService.type';
import type { PendingImage } from '@utils/pendingImageUtils';
import type { CollectionId } from '@app-types/models';
import type { AddCopy } from '../../../addUtils';

// What one Save of the Add form hands over: the funko, the collections it goes in, what each copy holds, and the
// images picked.
export type AddFunkoSubmission = {
  funko: FunkoFields;
  collectionIds: CollectionId[];
  copy: AddCopy;
  images: PendingImage[];
};
