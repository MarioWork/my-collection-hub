import type { FunkoApiModel, FunkoSummaryApiModel, NamedApiModel } from '@app-types/models';
import { FUNKO_MATCH_FIELD_LABELS, EntryGridDensityUtil, FunkoMatchFieldUtil } from '@app-types/utility';
import { FUNKO_ROUTES_PATHS } from '@application/routes/routesUtils';
import EntryCardFrame from '@components/EntryCardFrame';
import { Badge } from '@components/ui/badge';

// A funko summary, plus what a search hit or a collection list adds to it. A copy's entry summary types its category
// as optional (another section's may have none), so the card takes it that way too.
type FunkoCardFunko = Omit<FunkoSummaryApiModel, 'category'> & { category: NamedApiModel | null } & Partial<
    Pick<FunkoApiModel, 'matchedOn' | 'collections'>
  >;

type Props = {
  funko: FunkoCardFunko;
  quantity?: number;
  density?: EntryGridDensityUtil;
};

type CornerProps = {
  funko: FunkoCardFunko;
};

// A hit on the name or the id is obvious from the card itself, so the caption leaves those out.
const SELF_EVIDENT_MATCHES: FunkoMatchFieldUtil[] = [FunkoMatchFieldUtil.NAME, FunkoMatchFieldUtil.ID];

// The image's top-left corner: Chase and the exclusive, when the funko has them.
function ChaseAndExclusive({ funko }: CornerProps) {
  return (
    <div className="absolute top-2 left-2 flex gap-1">
      {funko.isChase ? (
        <Badge className="bg-accent-soft text-accent-soft-foreground" variant="secondary">
          Chase
        </Badge>
      ) : null}
      {funko.exclusive ? <Badge variant="secondary">{funko.exclusive}</Badge> : null}
    </div>
  );
}

// Image first, two badges at most, the whole card is the link (EntryCardFrame). Matched-by caption only when a
// search hit it.
function FunkoCard({ funko, quantity, density = EntryGridDensityUtil.COMFORTABLE }: Props) {
  const matchedBy = (funko.matchedOn ?? []).filter((field) => !SELF_EVIDENT_MATCHES.includes(field));
  const isCompact = density === EntryGridDensityUtil.COMPACT;

  return (
    <EntryCardFrame
      entry={funko}
      to={FUNKO_ROUTES_PATHS.detail(String(funko.id))}
      quantity={quantity}
      imageCorner={<ChaseAndExclusive funko={funko} />}
    >
      <span className={isCompact ? 'truncate text-sm font-medium' : 'line-clamp-2 text-sm font-medium'}>
        {funko.name}
      </span>
      <span className="truncate text-xs text-muted-foreground">
        {[`#${funko.number}`, funko.category?.name].filter(Boolean).join(' · ')}
      </span>
      {matchedBy.length > 0 ? (
        <span className="truncate text-xs text-muted-foreground">
          Matched by {matchedBy.map((field) => FUNKO_MATCH_FIELD_LABELS[field]).join(', ')}
        </span>
      ) : null}
    </EntryCardFrame>
  );
}

export default FunkoCard;
