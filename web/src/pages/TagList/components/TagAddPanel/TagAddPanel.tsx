import ManageAddPanel from '@components/ManageAddPanel';
import { useSectionPaths } from '@hooks/useSectionPaths';

// Routed under tags/add: the form, posting to the list's own action.
function TagAddPanel() {
  const sectionPaths = useSectionPaths();

  return (
    <ManageAddPanel
      noun="tag"
      description="Labels on your items, like the box or shelf they sit in."
      hasNotes
      addPath={sectionPaths.tags.BASE}
    />
  );
}

export default TagAddPanel;
