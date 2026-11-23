import type { SectionTotals } from '../types';
import SectionCard from './SectionCard';

type Props = {
  sectionTotals: SectionTotals[];
};

const HEADING_ID = 'sections-heading';

// A card per live section; the sections not built yet are left out.
function SectionCards({ sectionTotals }: Props) {
  return (
    <section aria-labelledby={HEADING_ID} className="flex flex-col gap-3">
      <h2 id={HEADING_ID} className="text-lg font-semibold">
        Sections
      </h2>
      <ul className="grid gap-3 @md:grid-cols-2 @5xl:grid-cols-3">
        {sectionTotals.map((totals) => (
          <li key={totals.section}>
            <SectionCard sectionTotals={totals} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default SectionCards;
