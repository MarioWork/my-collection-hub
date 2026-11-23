import type { SectionUtil } from '@app-types/utility';
import type { NamedApiModel } from './namedApiModel.type';

// A related row with the section it belongs to: a search hit links to that section's page.
export interface SectionNamedApiModel extends NamedApiModel {
  section: SectionUtil;
}
