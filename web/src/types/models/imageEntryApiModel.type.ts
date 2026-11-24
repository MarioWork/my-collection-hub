import type { SectionUtil } from '@app-types/utility';
import type { NamedApiModel } from './namedApiModel.type';

// The entry an image belongs to (a funko, a statue...), as GET /images and /images/groups embed it. `code` tells it
// apart in its section: a funko's number, a Lego set's number, a book's ISBN; null for a statue or a title, and for
// an entry that left it empty.
export interface ImageEntryApiModel extends NamedApiModel {
  section: SectionUtil;
  code: string | null;
}
