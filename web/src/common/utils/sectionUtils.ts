import { mixed } from 'yup';
import { SectionUtil } from '@app-types/utility';

// What each section is called on screen.
export const SECTION_LABELS: Record<SectionUtil, string> = {
  [SectionUtil.FUNKO]: 'Funko',
  [SectionUtil.STATUES]: 'Statues',
  [SectionUtil.BOOKS]: 'Books',
  [SectionUtil.MEDIA]: 'Media',
  [SectionUtil.LEGO]: 'Lego',
};

// The sections with pages of their own. The others are not built yet, so the app does not show them at all: no
// navigation entry, no card on the Home page.
export const LIVE_SECTIONS: SectionUtil[] = [SectionUtil.FUNKO];

// The section a create request names: the API refuses one it does not know.
export const sectionSchema = mixed<SectionUtil>().oneOf(Object.values(SectionUtil)).required();
