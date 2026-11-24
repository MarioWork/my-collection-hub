import type { FunkoFields } from '@services/funkoService/funkoService.type';
import type { PendingImage } from '@utils/pendingImageUtils';
import type { AddItem } from '../../../addUtils';

// What one Save of the Add form hands over: the funko, one item per chosen collection, and the images picked.
export type AddFunkoSubmission = {
  funko: FunkoFields;
  items: AddItem[];
  images: PendingImage[];
};
