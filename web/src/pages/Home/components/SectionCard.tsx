import { Link } from 'react-router';
import { SECTION_ROUTES_PATHS } from '@application/routes/routesUtils';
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

// One section: its name (a link to its home, stretched over the card), how many entries are in its collections, and
// what they are worth (what was paid for every copy in them). Both numbers cover all the section's collections.
function SectionCard({ sectionTotals: { section, stats } }: Props) {
  const Icon = SECTION_ICONS[section];
  const label = SECTION_LABELS[section];
  const headingId = `section-card-${section}`;
  const valueCents = stats.collections.reduce((sum, collection) => sum + collection.totalSpentCents, 0);

  return (
    <Card className={CARD_HOVER_CLASS} aria-labelledby={headingId} role="article">
      <CardHeader>
        <h3 id={headingId} className="flex items-center gap-2 text-lg font-semibold">
          <Icon className="size-5 text-primary" aria-hidden="true" />
          <Link
            viewTransition
            to={SECTION_ROUTES_PATHS.home(section)}
            className="outline-none after:absolute after:inset-0 after:rounded-xl"
          >
            {label}
          </Link>
        </h3>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-2 gap-3 tabular-nums">
          <SectionFigure label="In your collections" value={String(stats.funkoCount)} />
          <SectionFigure label="Value" value={formatCents(valueCents)} />
        </dl>
      </CardContent>
    </Card>
  );
}

export default SectionCard;
