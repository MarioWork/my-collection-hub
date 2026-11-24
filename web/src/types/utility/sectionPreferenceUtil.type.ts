import type { SectionUtil } from './sectionUtil.type';

// One section in the Settings "Sections" preference: where it sits in the order, and whether it is shown.
export type SectionPreferenceUtil = {
  section: SectionUtil;
  isShown: boolean;
};
