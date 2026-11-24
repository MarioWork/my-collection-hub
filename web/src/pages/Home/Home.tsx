import { useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import { BASE_ROUTES_PATHS, SEARCH_PAGE_PARAMS } from '@application/routes/routesUtils';
import PageHeader from '@components/PageHeader';
import RecentEntries from '@components/RecentEntries';
import SearchForm from '@components/SearchForm';
import { PAGE_ICONS } from '@utils/navigationUtils';
import SectionCards from './components/SectionCards';
import type { loader } from './homeLoader';

// The overview of everything collected: a search across every section, a card per section, and the newest entries.
// No Add here: adding happens inside a section.
function Home() {
  const { sectionTotals, recentEntries } = useLoaderData<LoaderDataUtil<typeof loader>>();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader icon={PAGE_ICONS.HOME} title="Home" description="Everything you collect, at a glance.">
        <SearchForm
          action={BASE_ROUTES_PATHS.SEARCH}
          paramName={SEARCH_PAGE_PARAMS.QUERY}
          label="Search every section"
          placeholder="Name, category, series, tag…"
        />
      </PageHeader>
      <SectionCards sectionTotals={sectionTotals} />
      <RecentEntries recentEntries={recentEntries} />
    </div>
  );
}

export default Home;
