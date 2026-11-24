// How each section's group in the navigation (the sidebar, the phone menu) opens when the app loads.
export const SidebarSectionsStartUtil = {
  COLLAPSED: 'collapsed',
  EXPANDED: 'expanded',
} as const;

export type SidebarSectionsStartUtil = (typeof SidebarSectionsStartUtil)[keyof typeof SidebarSectionsStartUtil];
