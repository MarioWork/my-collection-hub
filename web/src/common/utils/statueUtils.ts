import type { StatueApiModel } from '@app-types/models';
import type { CardDetailsUtil } from '@app-types/utility';

// How many statues a page of the list holds.
export const STATUE_PAGE_SIZE = '24';

// The facts a statue's card shows under its name.
type StatueCardFacts = Pick<StatueApiModel, 'maker' | 'scale'>;

// What a statue's card shows under its name: its maker and its scale ("Sideshow · 1:4"), whichever it has.
export function statueCardDetails({ maker, scale }: StatueCardFacts): CardDetailsUtil {
  return [maker?.name ?? null, scale?.name ?? null];
}
