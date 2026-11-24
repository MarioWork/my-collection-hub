import LayoutMenu from '@components/LayoutMenu';
import { useEntryLayout } from '@hooks/useEntryLayout';
import { useSection } from '@hooks/useSection';
import { SECTION_ENTRY_LAYOUTS } from '@utils/layoutUtils';

// The layout menu of a section's entries list, right-aligned in its toolbar (on a phone it wraps to the left). The
// same saved choice as the section's Configurations page, so changing either changes both.
function SectionLayoutMenu() {
  const section = useSection();
  const { layout, setLayout } = useEntryLayout(section);

  return (
    <div className="flex items-center gap-2 @md:ml-auto">
      <LayoutMenu value={layout} onChange={setLayout} layouts={SECTION_ENTRY_LAYOUTS[section]} />
    </div>
  );
}

export default SectionLayoutMenu;
