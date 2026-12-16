import type { ReactNode } from 'react';
import { Separator } from '@components/ui/separator';

type Props = {
  // The h1's id, which names the tile.
  titleId: string;
  name: string;
  // Beside the name: the Owned / Wishlist icons, Edit and Delete.
  actions: ReactNode;
  // The facts, as SpecRows.
  children: ReactNode;
};

// An entry at a glance, in one tile: the page's one h1 and the actions, then its facts.
function EntrySummary({ titleId, name, actions, children }: Props) {
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      {/* On the narrowest phones the actions move under the name instead of pushing the tile off the screen. */}
      <div className="flex items-start justify-between gap-3 max-[22rem]:flex-wrap">
        <h1 id={titleId} className="text-2xl font-semibold tracking-tight text-balance lg:text-3xl">
          {name}
        </h1>
        <div className="flex shrink-0 items-center gap-1">{actions}</div>
      </div>
      <Separator />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">{children}</dl>
    </section>
  );
}

export default EntrySummary;
