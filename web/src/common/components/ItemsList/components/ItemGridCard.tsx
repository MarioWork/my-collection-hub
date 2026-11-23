import type { CollectionItemApiModel } from '@app-types/models';
import EntryCard from '@components/EntryCard';
import FunkoCard from '@components/FunkoCard';
import { EntryGridDensityUtil } from '@app-types/utility';
import { useItemsListContext } from '../hooks/useItemsListContext';
import ItemGridFacts from './ItemGridFacts';
import ItemRowMenu from './ItemRowMenu';
import { cn } from '@utils/classNameUtils';
import { entryDetailPath } from '@utils/entryLinkUtils';
import { DIMMABLE_CLASS, DIMMED_CLASS, FADE_IN_CLASS } from '@utils/motionUtils';

type Props = {
  item: CollectionItemApiModel;
  density: EntryGridDensityUtil;
};

// An item in the grid layouts: the funko's card (with how many copies), the item's ⋯ menu over the image and, in
// the large grid, the copy's condition, price and tags.
function ItemGridCard({ item, density }: Props) {
  const { busyItemId } = useItemsListContext();
  const isBusy = busyItemId === item.id;
  // The small grid stays image and name for scanning a shelf; the large one also shows the copy's facts.
  const isLargeGrid = density === EntryGridDensityUtil.COMFORTABLE;

  return (
    <li className={cn('relative', FADE_IN_CLASS, DIMMABLE_CLASS, isBusy && DIMMED_CLASS)}>
      {item.funko ? (
        <FunkoCard funko={item.funko} quantity={item.quantity} density={density} />
      ) : (
        <EntryCard
          entry={item.entry}
          to={entryDetailPath(item.entry)}
          details={[item.entry.category?.name]}
          quantity={item.quantity}
          density={density}
        />
      )}
      {isLargeGrid ? <ItemGridFacts item={item} /> : null}
      <div className="absolute top-2 right-2">
        <ItemRowMenu item={item} isOnImage />
      </div>
    </li>
  );
}

export default ItemGridCard;
