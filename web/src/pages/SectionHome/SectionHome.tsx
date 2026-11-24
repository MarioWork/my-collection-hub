import { useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import PageHeader from '@components/PageHeader';
import RecentEntries from '@components/RecentEntries';
import SearchForm from '@components/SearchForm';
import { LIST_QUERY_PARAM } from '@utils/entryLinkUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import { SECTION_LABELS } from '@utils/sectionUtils';
import CategoryBars from './components/CategoryBars';
import CollectionsOverview from './components/CollectionsOverview';
import QuickActions from './components/QuickActions';
import StatsGrid from './components/StatsGrid';
import type { loader } from './sectionHomeLoader';
import { entriesWordOf, SECTION_HOME_WORDS } from './sectionHomeUtils';

// Every section's home, the same parts for each: its totals, a search of its entries, the newest of them, its
// collections and categories, and Add.
function SectionHome() {
  const { section, stats, recentEntries } = useLoaderData<LoaderDataUtil<typeof loader>>();

  const entriesWord = entriesWordOf(section);
  const entriesPath = sectionRoutesPaths(section).entries.BASE;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        icon={SECTION_ICONS[section]}
        title={SECTION_LABELS[section]}
        description={`Your ${entriesWord} at a glance.`}
        actions={<QuickActions section={section} />}
      >
        <SearchForm
          action={entriesPath}
          paramName={LIST_QUERY_PARAM}
          label={`Search the ${entriesWord}`}
          placeholder={SECTION_HOME_WORDS[section].searchPlaceholder}
        />
      </PageHeader>
      <StatsGrid section={section} stats={stats} />
      <RecentEntries recentEntries={recentEntries} allEntriesLink={{ to: entriesPath, label: `All ${entriesWord}` }} />
      <div className="grid gap-6 @3xl:grid-cols-2">
        <CollectionsOverview collections={stats.collections} />
        <CategoryBars section={section} categories={stats.byCategory} />
      </div>
    </div>
  );
}

export default SectionHome;
