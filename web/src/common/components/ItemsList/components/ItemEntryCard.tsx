import type { CollectionItemApiModel } from '@app-types/models';
import { SectionUtil, type EntryGridDensityUtil } from '@app-types/utility';
import EntryCard from '@components/EntryCard';
import FunkoCard from '@components/FunkoCard';
import { entryDetailPath } from '@utils/entryLinkUtils';
import { getEntryDetailsFacts } from '@utils/entryDetailsUtils';

type Props = {
  item: CollectionItemApiModel;
  density: EntryGridDensityUtil;
};

// The copy's entry as its own section's card, with how many copies: a funko's card (number, chase, exclusive), or
// any other section's entry card with that section's facts under the name.
function ItemEntryCard({ item: { entry, details, quantity }, density }: Props) {
  if (details.section === SectionUtil.FUNKO) {
    return <FunkoCard funko={{ ...entry, ...details }} quantity={quantity} density={density} />;
  }

  return (
    <EntryCard
      entry={entry}
      to={entryDetailPath(entry)}
      details={getEntryDetailsFacts(details)}
      quantity={quantity}
      density={density}
    />
  );
}

export default ItemEntryCard;
