import { SidebarSeparator } from '@components/ui/sidebar';

// The line between the sidebar's groups. shadcn's SidebarSeparator asks for `mx-2 w-auto`, but its Separator's
// `data-horizontal:w-full` outranks a plain `w-auto`, so the line was the sidebar's full width plus its margin and
// the sidebar scrolled sideways. The same variant here lets `w-auto` win.
function SidebarDivider() {
  return <SidebarSeparator className="data-horizontal:w-auto" />;
}

export default SidebarDivider;
