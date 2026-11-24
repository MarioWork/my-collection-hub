import { Boxes, Coins, Images } from 'lucide-react';
import type { StatsApiModel } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';
import { IMAGE_ROUTES_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';
import StatTile from './StatTile';
import { formatCents } from '@utils/moneyUtils';
import { formatBytes } from '@utils/byteUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import { countLabel, countWord } from '@utils/countUtils';
import { SECTION_CATEGORY_NOUNS, SECTION_ENTRY_LABELS, SECTION_ENTRY_NOUNS } from '@utils/sectionUtils';
import { entriesWordOf, SECTION_HOME_WORDS } from '../sectionHomeUtils';

type Props = {
  section: SectionUtil;
  stats: StatsApiModel;
};

// Four numbers, all about the section's collections: the entries in them, pieces in the default collection, money in
// it, images of those entries (a link to the Images page).
function StatsGrid({ section, stats }: Props) {
  const sectionPaths = sectionRoutesPaths(section);

  const defaultCollection = stats.collections.find((collection) => collection.isDefault);
  const ownedEntryCount = defaultCollection?.itemCount ?? 0;
  const ownedLabel = defaultCollection ? `In ${defaultCollection.name}` : 'Owned';
  const ownedPath = defaultCollection ? sectionPaths.collections.detail(String(defaultCollection.id)) : undefined;

  return (
    <section aria-label="Overview" className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
      <StatTile
        icon={SECTION_ICONS[section]}
        label={SECTION_ENTRY_LABELS[section]}
        value={String(stats.entryCount)}
        hint={countLabel(
          stats.categoryCount,
          SECTION_CATEGORY_NOUNS[section],
          SECTION_HOME_WORDS[section].categoriesLabel,
        )}
        to={sectionPaths.entries.BASE}
      />
      <StatTile
        icon={Boxes}
        label={ownedLabel}
        value={String(defaultCollection?.totalQuantity ?? 0)}
        hint={`${ownedEntryCount} different ${countWord(ownedEntryCount, SECTION_ENTRY_NOUNS[section], entriesWordOf(section))}`}
        to={ownedPath}
      />
      <StatTile
        icon={Coins}
        label="Total"
        value={formatCents(defaultCollection?.totalSpentCents ?? 0)}
        hint={ownedLabel}
        to={ownedPath}
      />
      <StatTile
        icon={Images}
        label="Images"
        value={String(stats.imageCount)}
        hint={formatBytes(stats.imageBytes)}
        to={IMAGE_ROUTES_PATHS.BASE}
      />
    </section>
  );
}

export default StatsGrid;
