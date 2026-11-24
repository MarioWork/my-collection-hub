// The page on screen in the sidebar (a page link or a section's page): filled with the primary colour, its hover a
// shade darker. Hover on the others stays the quiet grey.
export const SIDEBAR_ACTIVE_LINK_CLASS =
  'data-active:bg-sidebar-primary data-active:text-sidebar-primary-foreground data-active:hover:bg-primary-hover data-active:hover:text-sidebar-primary-foreground';

// The name of a section's list of pages in the navigation. Not the section's own name, which a section's list
// already gives its grid ("Statues").
export function sectionPagesLabel(sectionLabel: string): string {
  return `${sectionLabel} pages`;
}
