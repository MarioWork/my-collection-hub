import type { SectionUtil } from './sectionUtil.type';

// A section with pages of its own (LIVE_SECTIONS in @utils/sectionUtils): the routes, the navigation and the Home page
// are built per one. Every section is live now, so it is any section; LIVE_SECTIONS keeps their order on screen.
export type LiveSectionUtil = SectionUtil;
