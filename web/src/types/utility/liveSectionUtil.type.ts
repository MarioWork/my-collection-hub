import type { LIVE_SECTIONS } from '@utils/sectionUtils';

// A section with pages of its own (LIVE_SECTIONS): the routes, the navigation and the Home page are built per one.
export type LiveSectionUtil = (typeof LIVE_SECTIONS)[number];
