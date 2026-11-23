import type { ReactNode } from 'react';
import { FunkoGridDensityUtil, SectionUtil, type LiveSectionUtil } from '@app-types/utility';
import FunkoCard from '@components/FunkoCard';
import FunkoGrid from '@components/FunkoGrid';
import type { RecentAdd } from '../types';

type Props = {
  recentAdds: RecentAdd[];
};

const HEADING_ID = 'recent-adds-heading';

// Each section's card for one of its entries. A new section adds its card here.
const RECENT_ADD_CARDS: Record<LiveSectionUtil, (recentAdd: RecentAdd) => ReactNode> = {
  [SectionUtil.FUNKO]: ({ funko }) => <FunkoCard funko={funko} density={FunkoGridDensityUtil.COMPACT} />,
};

// The cards, each drawn by its own section.
function RecentAddsGrid({ recentAdds }: Props) {
  return (
    <FunkoGrid label="Recently added" density={FunkoGridDensityUtil.COMPACT}>
      {recentAdds.map((recentAdd) => (
        <li key={`${recentAdd.section}-${recentAdd.id}`}>{RECENT_ADD_CARDS[recentAdd.section](recentAdd)}</li>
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
