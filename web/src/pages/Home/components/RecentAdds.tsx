import type { ReactNode } from 'react';
import { FunkoGridDensityUtil, SectionUtil, type LiveSectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryCard from '@components/EntryCard';
import FunkoCard from '@components/FunkoCard';
import FunkoGrid from '@components/FunkoGrid';
import { bookSeriesLine } from '@utils/bookUtils';
import { legoSetCardDetails } from '@utils/legoSetUtils';
import { mediaTitleCardDetails } from '@utils/mediaUtils';
import type { RecentAdd, RecentAddItems, RecentAddOf } from '../types';

type Props = {
  recentAdds: RecentAdd[];
};

const HEADING_ID = 'recent-adds-heading';

type RecentAddCards = { [Section in LiveSectionUtil]: (item: RecentAddItems[Section]) => ReactNode };

// Each section's card for one of its entries. A new section adds its card here.
const RECENT_ADD_CARDS: RecentAddCards = {
  [SectionUtil.FUNKO]: (funko) => <FunkoCard funko={funko} density={FunkoGridDensityUtil.COMPACT} />,
  [SectionUtil.STATUES]: ({ id, name, primaryImage, maker, scale }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.STATUES).catalogue.detail(String(id))}
      details={[maker?.name, scale?.name]}
      density={FunkoGridDensityUtil.COMPACT}
    />
  ),
  [SectionUtil.MEDIA]: ({ id, name, primaryImage, year, format }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.MEDIA).catalogue.detail(String(id))}
      details={mediaTitleCardDetails({ year, format })}
      density={FunkoGridDensityUtil.COMPACT}
    />
  ),
  [SectionUtil.LEGO]: ({ id, name, primaryImage, setNumber, year }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.LEGO).catalogue.detail(String(id))}
      details={legoSetCardDetails({ setNumber, year })}
      density={FunkoGridDensityUtil.COMPACT}
    />
  ),
  [SectionUtil.BOOKS]: ({ id, name, primaryImage, author, series, volumeNumber }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.BOOKS).catalogue.detail(String(id))}
      details={[author?.name, bookSeriesLine({ series, volumeNumber })]}
      density={FunkoGridDensityUtil.COMPACT}
    />
  ),
};

// One recent add drawn with its own section's card.
function recentAddCard<Section extends LiveSectionUtil>({ section, item }: RecentAddOf<Section>): ReactNode {
  const card: (item: RecentAddItems[Section]) => ReactNode = RECENT_ADD_CARDS[section];

  return card(item);
}

// The cards, each drawn by its own section.
function RecentAddsGrid({ recentAdds }: Props) {
  return (
    <FunkoGrid label="Recently added" density={FunkoGridDensityUtil.COMPACT}>
      {recentAdds.map((recentAdd) => (
        <li key={`${recentAdd.section}-${recentAdd.id}`}>{recentAddCard(recentAdd)}</li>
      ))}
    </FunkoGrid>
  );
}

// The newest entries across every section, newest first, each drawn with its own section's card.
function RecentAdds({ recentAdds }: Props) {
  if (recentAdds.length === 0) return null;

  return (
    <section aria-labelledby={HEADING_ID} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <h2 id={HEADING_ID} className="text-lg font-semibold">
        Recently added
      </h2>
      <RecentAddsGrid recentAdds={recentAdds} />
    </section>
  );
}

export default RecentAdds;
