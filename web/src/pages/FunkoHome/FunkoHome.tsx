import { useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import { FUNKO_ROUTES_PATHS } from '@application/routes/routesUtils';
import PageHeader from '@components/PageHeader';
import RecentFunkos from '@components/RecentFunkos';
import SearchForm from '@components/SearchForm';
import { FunkoApiSearchFields } from '@services/funkoService/funkoService';
import { SECTION_ICONS } from '@utils/navigationUtils';
import { SECTION_LABELS } from '@utils/sectionUtils';
import CategoryBars from './components/CategoryBars';
import CollectionsOverview from './components/CollectionsOverview';
import QuickActions from './components/QuickActions';
import StatsGrid from './components/StatsGrid';
import type { loader } from './funkoHomeLoader';

// The Funko section's own home: its totals, a search of its catalogue, the newest funkos, its collections and
// categories, and Add.
function FunkoHome() {
  const { section, stats, recentFunkos } = useLoaderData<LoaderDataUtil<typeof loader>>();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        icon={SECTION_ICONS[section]}
        title={SECTION_LABELS[section]}
        description="Your funkos at a glance."
        actions={<QuickActions />}
      >
        <SearchForm
          action={FUNKO_ROUTES_PATHS.BASE}
          paramName={FunkoApiSearchFields.QUERY}
          label="Search the funkos"
          placeholder="Name, number, series…"
        />
      </PageHeader>
      <StatsGrid stats={stats} />
      <RecentFunkos funkos={recentFunkos} />
      <div className="grid gap-6 @3xl:grid-cols-2">
        <CollectionsOverview collections={stats.collections} />
        <CategoryBars categories={stats.byCategory} />
      </div>
    </div>
  );
}

export default FunkoHome;
