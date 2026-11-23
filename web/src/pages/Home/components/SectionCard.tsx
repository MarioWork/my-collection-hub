import { Link } from 'react-router';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { Card, CardContent, CardHeader } from '@components/ui/card';
import { CARD_HOVER_CLASS } from '@utils/cardUtils';
import { formatCents } from '@utils/moneyUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import { SECTION_LABELS } from '@utils/sectionUtils';
import type { SectionTotals } from '../types';

type Props = {
  sectionTotals: SectionTotals;
};

type SectionFigureProps = {
  label: string;
  value: string;
};

// One number on the card, its label above it.
function SectionFigure({ label, value }: SectionFigureProps) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-semibold">{value}</dd>
    </div>
  );
}

type SectionCardTitleProps = {
  section: SectionTotals['section'];
  headingId: string;
};

// The section's name, a link to its home stretched over the whole card, with its own ring for keyboard focus.
function SectionCardTitle({ section, headingId }: SectionCardTitleProps) {
  const Icon = SECTION_ICONS[section];

  return (
    <h3 id={headingId} className="flex items-center gap-2 text-lg font-semibold">
      <Icon className="size-5 text-primary" aria-hidden="true" />
      <Link
        viewTransition
        to={sectionRoutesPaths(section).HOME}
        className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:ring-2 focus-visible:ring-ring"
      >
        {SECTION_LABELS[section]}
      </Link>
    </h3>
  );
}

type SectionFiguresProps = {
  stats: SectionTotals['stats'];
};

// How many entries are in the section's collections, and what was paid for every copy in them.
function SectionFigures({ stats }: SectionFiguresProps) {
  const valueCents = stats.collections.reduce((sum, collection) => sum + collection.totalSpentCents, 0);

  return (
    <dl className="grid grid-cols-2 gap-3 tabular-nums">
      <SectionFigure label="In your collections" value={String(stats.entryCount)} />
      <SectionFigure label="Value" value={formatCents(valueCents)} />
    </dl>
  );
}

// One section: its name (a link to its home, stretched over the card), how many entries are in its collections, and
// what they are worth (what was paid for every copy in them). Both numbers cover all the section's collections.
function SectionCard({ sectionTotals: { section, stats } }: Props) {
  const headingId = `section-card-${section}`;

  return (
    <Card className={CARD_HOVER_CLASS} aria-labelledby={headingId} role="article">
      <CardHeader>
        <SectionCardTitle section={section} headingId={headingId} />
      </CardHeader>
      <CardContent>
        <SectionFigures stats={stats} />
      </CardContent>
    </Card>
  );
}

export default SectionCard;
