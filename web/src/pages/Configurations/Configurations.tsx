import { Outlet, useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import PageHeader from '@components/PageHeader';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import { PAGE_ICONS } from '@utils/navigationUtils';
import { SECTION_LABELS } from '@utils/sectionUtils';
import ManagedListSection from './components/ManagedListSection';
import type { loader } from './configurationsLoader';

// A section's managed lists, the values its forms pick from (for Funko: categories and series). Each New form is a
// routed panel over the page; on phones it is its own page instead.
function Configurations() {
  const childPage = useMobileChildPage();
  const { section, lists } = useLoaderData<LoaderDataUtil<typeof loader>>();

  if (childPage) return childPage;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={PAGE_ICONS.CONFIGURATIONS}
        title="Configurations"
        description={`The lists ${SECTION_LABELS[section]}'s forms pick from. A value still in use cannot be deleted.`}
      />
      <div className="grid items-start gap-4 @4xl:grid-cols-2">
        {lists.map(({ kind, values }) => (
          <ManagedListSection key={kind} kind={kind} values={values} />
        ))}
      </div>
      <Outlet />
    </div>
  );
}

export default Configurations;
