import type { CollectionItemApiModel, EntryDetailsBySection, EntryDetailsOf } from '@app-types/models';
import { ITEM_CONDITION_LABELS, SectionUtil, type CardDetailsUtil } from '@app-types/utility';
import { bookCardDetails } from '@utils/bookUtils';
import { legoSetCardDetails } from '@utils/legoSetUtils';
import { mediaTitleCardDetails } from '@utils/mediaUtils';
import { statueCardDetails } from '@utils/statueUtils';
import { formatIsoDate } from '@utils/dateUtils';
import { formatCents } from '@utils/moneyUtils';

// The one-line summary of a copy on a phone card: quantity, then only the facts that are filled in.
export function getItemFacts(item: CollectionItemApiModel): string[] {
  const condition = item.condition ? ITEM_CONDITION_LABELS[item.condition] : null;
  const price = item.purchasePriceCents === null ? null : formatCents(item.purchasePriceCents, item.purchaseCurrency);
  const purchasedAt = item.purchasedAt ? formatIsoDate(item.purchasedAt) : null;

  return [`×${item.quantity}`, condition, price, purchasedAt].filter((fact): fact is string => fact !== null);
}

// The copy's two most telling facts for a grid card ("Out of box · 9,99 €"); the quantity is the card's own badge.
export function getItemGridFacts(item: CollectionItemApiModel): string[] {
  const condition = item.condition ? ITEM_CONDITION_LABELS[item.condition] : null;
  const price = item.purchasePriceCents === null ? null : formatCents(item.purchasePriceCents, item.purchaseCurrency);

  return [condition, price].filter((fact): fact is string => fact !== null);
}

type EntryDetailsFacts = { [Section in SectionUtil]: (details: EntryDetailsBySection[Section]) => CardDetailsUtil };

// Each section's own facts of a copy's entry, as its list's cards show them. A new section adds its line here.
const ENTRY_DETAILS_FACTS: EntryDetailsFacts = {
  [SectionUtil.FUNKO]: ({ number, series }) => [`#${number}`, series.name],
  [SectionUtil.STATUES]: statueCardDetails,
  [SectionUtil.BOOKS]: bookCardDetails,
  [SectionUtil.MEDIA]: mediaTitleCardDetails,
  [SectionUtil.LEGO]: legoSetCardDetails,
};

// A copy's entry facts of its own section ("Sideshow · 1:4", "#03 · Marvel Studios"), the empty ones left out.
export function getEntryDetailsFacts<Section extends SectionUtil>(details: EntryDetailsOf<Section>): string[] {
  const facts: (details: EntryDetailsBySection[Section]) => CardDetailsUtil = ENTRY_DETAILS_FACTS[details.section];

  return facts(details).filter((fact): fact is string => Boolean(fact));
}
