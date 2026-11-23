import { Link } from 'react-router';
import { SECTION_ROUTES_PATHS } from '@application/routes/routesUtils';
import { Card, CardContent, CardHeader } from '@components/ui/card';
import { formatCents } from '@utils/moneyUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import { SECTION_LABELS } from '@utils/sectionUtils';
import type { SectionTotals } from '../types';

type Props = {
  sectionTotals: SectionTotals;
};

// The app's card hover (primary outline, no lift, no background change), shown for keyboard focus too.
const HOVER_CLASS =
  'relative h-full transition-shadow duration-200 focus-within:ring-2 focus-within:ring-primary hover:ring-2 hover:ring-primary';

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
// what its default collection is worth (what was paid for it).
function SectionCard({ sectionTotals: { section, stats } }: Props) {
  const Icon = SECTION_ICONS[section];
  const label = SECTION_LABELS[section];
  const headingId = `section-card-${section}`;
  const defaultCollection = stats.collections.find((collection) => collection.isDefault);
  const valueLabel = defaultCollection ? `Value of ${defaultCollection.name}` : 'Value';

  return (
    <Card className={HOVER_CLASS} aria-labelledby={headingId} role="article">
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
          <SectionFigure label={valueLabel} value={formatCents(defaultCollection?.totalSpentCents ?? 0)} />
        </dl>
      </CardContent>
    </Card>
  );
}

export default SectionCard;
