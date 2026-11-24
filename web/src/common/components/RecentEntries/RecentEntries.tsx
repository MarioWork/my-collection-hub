import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  EntryGridDensityUtil,
  SectionUtil,
  type RecentEntryItemsUtil,
  type RecentEntryOfUtil,
  type RecentEntryUtil,
} from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryCard from '@components/EntryCard';
import EntryGrid from '@components/EntryGrid';
import FunkoCard from '@components/FunkoCard';
import LinkButton from '@components/LinkButton';
import { bookCardDetails } from '@utils/bookUtils';
import { legoSetCardDetails } from '@utils/legoSetUtils';
import { gameCardDetails } from '@utils/gameUtils';
import { mediaTitleCardDetails } from '@utils/mediaUtils';
import { statueCardDetails } from '@utils/statueUtils';

// The link beside the heading to the whole list ("All statues"), on a section's home.
type AllEntriesLink = {
  to: string;
  label: string;
};

type Props = {
  recentEntries: RecentEntryUtil[];
  allEntriesLink?: AllEntriesLink;
};

type GridProps = {
  recentEntries: RecentEntryUtil[];
};

const HEADING_ID = 'recent-entries-heading';

type RecentEntryCards = { [Section in SectionUtil]: (item: RecentEntryItemsUtil[Section]) => ReactNode };

// Each section's card for one of its entries. A new section adds its card here.
const RECENT_ENTRY_CARDS: RecentEntryCards = {
  [SectionUtil.FUNKO]: (funko) => <FunkoCard funko={funko} density={EntryGridDensityUtil.COMPACT} />,
  [SectionUtil.STATUES]: ({ id, name, primaryImage, maker, scale }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.STATUES).entries.detail(String(id))}
      details={statueCardDetails({ maker, scale })}
      density={EntryGridDensityUtil.COMPACT}
    />
  ),
  [SectionUtil.MEDIA]: ({ id, name, primaryImage, year, format }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.MEDIA).entries.detail(String(id))}
      details={mediaTitleCardDetails({ year, format })}
      density={EntryGridDensityUtil.COMPACT}
    />
  ),
  [SectionUtil.GAMES]: ({ id, name, primaryImage, platform, year }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.GAMES).entries.detail(String(id))}
      details={gameCardDetails({ platform, year })}
      density={EntryGridDensityUtil.COMPACT}
    />
  ),
  [SectionUtil.LEGO]: ({ id, name, primaryImage, setNumber, year }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.LEGO).entries.detail(String(id))}
      details={legoSetCardDetails({ setNumber, year })}
      density={EntryGridDensityUtil.COMPACT}
    />
  ),
  [SectionUtil.BOOKS]: ({ id, name, primaryImage, author, series, volumeNumber }) => (
    <EntryCard
      entry={{ name, primaryImage }}
      to={sectionRoutesPaths(SectionUtil.BOOKS).entries.detail(String(id))}
      details={bookCardDetails({ author, series, volumeNumber })}
      density={EntryGridDensityUtil.COMPACT}
    />
  ),
};

// One recent entry drawn with its own section's card.
function recentEntryCard<Section extends SectionUtil>({ section, item }: RecentEntryOfUtil<Section>): ReactNode {
  const card: (item: RecentEntryItemsUtil[Section]) => ReactNode = RECENT_ENTRY_CARDS[section];

  return card(item);
}

// The cards, each drawn by its own section.
function RecentEntriesGrid({ recentEntries }: GridProps) {
  return (
    <EntryGrid label="Recently added" density={EntryGridDensityUtil.COMPACT}>
      {recentEntries.map((recentEntry) => (
        <li key={`${recentEntry.section}-${recentEntry.id}`}>{recentEntryCard(recentEntry)}</li>
      ))}
    </EntryGrid>
  );
}

// The newest entries, newest first, each drawn with its own section's card: every section's on the Home page, one
// section's (with a link to its whole list) on that section's home.
function RecentEntries({ recentEntries, allEntriesLink }: Props) {
  if (recentEntries.length === 0) return null;

  return (
    <section aria-labelledby={HEADING_ID} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 id={HEADING_ID} className="text-lg font-semibold">
          Recently added
        </h2>
        {allEntriesLink && (
          <LinkButton to={allEntriesLink.to} variant="ghost" size="sm">
            {allEntriesLink.label}
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </LinkButton>
        )}
      </div>
      <RecentEntriesGrid recentEntries={recentEntries} />
    </section>
  );
}

export default RecentEntries;
