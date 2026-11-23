import type { SectionUtil } from '@app-types/utility';
import type { NamedApiModel } from './namedApiModel.type';

// The entry an image belongs to (a funko, a statue...), as GET /images and /images/groups embed it. `number` is a
// funko's, empty for another section's entry.
export interface ImageEntryApiModel extends NamedApiModel {
  section: SectionUtil;
  number: string;
}
