import type { ReactNode } from 'react';
import { EntryGridDensityUtil, SectionUtil, type LiveSectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryCard from '@components/EntryCard';
import FunkoCard from '@components/FunkoCard';
import EntryGrid from '@components/EntryGrid';
import { bookCardDetails } from '@utils/bookUtils';
import { legoSetCardDetails } from '@utils/legoSetUtils';
import { mediaTitleCardDetails } from '@utils/mediaUtils';
import { statueCardDetails } from '@utils/statueUtils';
import type { RecentAdd, RecentAddItems, RecentAddOf } from '../types';

type Props = {
  recentAdds: RecentAdd[];
};

const HEADING_ID = 'recent-adds-heading';

type RecentAddCards = { [Section in LiveSectionUtil]: (item: RecentAddItems[Section]) => ReactNode };

// Each section's card for one of its entries. A new section adds its card here.
const RECENT_ADD_CARDS: RecentAddCards = {
  [SectionUtil.FUNKO]: (funko) => <FunkoCard funko={funko} density={EntryGridDensityUtil.COMPACT} />,
  [SectionUtil.STATUES]: ({ id, name, primaryImage, maker, scale }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.STATUES).catalogue.detail(String(id))}
      details={statueCardDetails({ maker, scale })}
      density={EntryGridDensityUtil.COMPACT}
    />
  ),
  [SectionUtil.MEDIA]: ({ id, name, primaryImage, year, format }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.MEDIA).catalogue.detail(String(id))}
      details={mediaTitleCardDetails({ year, format })}
      density={EntryGridDensityUtil.COMPACT}
    />
  ),
  [SectionUtil.LEGO]: ({ id, name, primaryImage, setNumber, year }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.LEGO).catalogue.detail(String(id))}
      details={legoSetCardDetails({ setNumber, year })}
      density={EntryGridDensityUtil.COMPACT}
    />
  ),
  [SectionUtil.BOOKS]: ({ id, name, primaryImage, author, series, volumeNumber }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.BOOKS).catalogue.detail(String(id))}
      details={bookCardDetails({ author, series, volumeNumber })}
      density={EntryGridDensityUtil.COMPACT}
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
    <EntryGrid label="Recently added" density={EntryGridDensityUtil.COMPACT}>
      {recentAdds.map((recentAdd) => (
        <li key={`${recentAdd.section}-${recentAdd.id}`}>{recentAddCard(recentAdd)}</li>
      ))}
    </EntryGrid>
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
