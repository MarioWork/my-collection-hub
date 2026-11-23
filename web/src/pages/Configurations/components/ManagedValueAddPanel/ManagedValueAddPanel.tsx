import { useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import ManageAddPanel from '@components/ManageAddPanel';
import { useSection } from '@hooks/useSection';
import { useSectionPaths } from '@hooks/useSectionPaths';
import { managedListCopy } from '../../configurationsUtils';
import type { loader } from './managedValueAddPanelLoader';

// Routed under configurations/<list>/add: the New form of that list, posting to the list's own create action.
function ManagedValueAddPanel() {
  const { kind } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { configurations } = useSectionPaths();
  const copy = managedListCopy(useSection(), kind);

  return (
    <ManageAddPanel
      noun={copy.noun}
      description={copy.addDescription}
      hasNotes={false}
      addPath={configurations.list(kind)}
    />
  );
}

export default ManagedValueAddPanel;
