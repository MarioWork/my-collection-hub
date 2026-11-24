import { Outlet, useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import PageHeader from '@components/PageHeader';
import { useMobileChildPage } from '@hooks/useMobileChildPage';
import { PAGE_ICONS } from '@utils/navigationUtils';
import { SECTION_LABELS } from '@utils/sectionUtils';
import ManagedListSection from './components/ManagedListSection';
import SectionPreferences from './components/SectionPreferences';
import type { loader } from './configurationsLoader';

// A section's preferences (where new entries go, how its lists open) and its managed lists, the values its forms
// pick from (for Funko: categories and series). Each New form is a routed panel over the page; on phones it is its
// own page instead.
function Configurations() {
  const childPage = useMobileChildPage();
  const { section, lists, collections } = useLoaderData<LoaderDataUtil<typeof loader>>();

  if (childPage) return childPage;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={PAGE_ICONS.CONFIGURATIONS}
        title="Configurations"
        description={`${SECTION_LABELS[section]}: its preferences and the lists its forms pick from. A value still in use cannot be deleted.`}
      />
      <div className="grid items-start gap-4 @4xl:grid-cols-2">
        <SectionPreferences collections={collections} />
        {lists.map(({ kind, values }) => (
          <ManagedListSection key={kind} kind={kind} values={values} />
        ))}
      </div>
      <Outlet />
    </div>
  );
}

export default Configurations;
