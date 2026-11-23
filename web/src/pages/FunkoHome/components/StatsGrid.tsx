import { Boxes, Coins, Images, Package } from 'lucide-react';
import type { StatsApiModel } from '@app-types/models';
import { IMAGE_ROUTES_PATHS } from '@application/routes/routesUtils';
import StatTile from './StatTile';
import { formatCents } from '@utils/moneyUtils';
import { formatBytes } from '@utils/byteUtils';
import { funkosInOwnCollectionsPath } from '@utils/funkoLinkUtils';
import { useSectionPaths } from '@hooks/useSectionPaths';

type Props = {
  stats: StatsApiModel;
};

// Four numbers, all about the signed-in user's own collections: the funkos in them, pieces in the default list,
// money in it, images of those funkos (a link to the Images page).
function StatsGrid({ stats }: Props) {
  const sectionPaths = useSectionPaths();

  const defaultCollection = stats.collections.find((collection) => collection.isDefault);
  const ownedLabel = defaultCollection ? `In ${defaultCollection.name}` : 'Owned';
  const ownedPath = defaultCollection ? sectionPaths.collections.detail(String(defaultCollection.id)) : undefined;

  return (
    <section aria-label="Overview" className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
      <StatTile
        icon={Package}
        label="Funkos"
        value={String(stats.entryCount)}
        hint={`${stats.categoryCount} categories`}
        to={funkosInOwnCollectionsPath()}
      />
      <StatTile
        icon={Boxes}
        label={ownedLabel}
        value={String(defaultCollection?.totalQuantity ?? 0)}
        hint={`${defaultCollection?.itemCount ?? 0} different funkos`}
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
