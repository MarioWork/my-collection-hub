import type { EntryDetailsBySection, EntryDetailsOf } from '@app-types/models';
import { SectionUtil, type CardDetailsUtil } from '@app-types/utility';
import { bookCardDetails } from '@utils/bookUtils';
import { legoSetCardDetails } from '@utils/legoSetUtils';
import { gameCardDetails } from '@utils/gameUtils';
import { mediaTitleCardDetails } from '@utils/mediaUtils';
import { statueCardDetails } from '@utils/statueUtils';

type EntryDetailsFacts = { [Section in SectionUtil]: (details: EntryDetailsBySection[Section]) => CardDetailsUtil };

// Each section's own facts of an entry, as its list's cards show them (a copy's card, a search hit). A new
// section adds its line here.
const ENTRY_DETAILS_FACTS: EntryDetailsFacts = {
  [SectionUtil.FUNKO]: ({ number, series }) => [`#${number}`, series.name],
  [SectionUtil.STATUES]: statueCardDetails,
  [SectionUtil.BOOKS]: bookCardDetails,
  [SectionUtil.MEDIA]: mediaTitleCardDetails,
  [SectionUtil.GAMES]: gameCardDetails,
  [SectionUtil.LEGO]: legoSetCardDetails,
};

// An entry's facts of its own section ("Sideshow · 1:4", "#03 · Marvel Studios"), the empty ones left out.
export function getEntryDetailsFacts<Section extends SectionUtil>(details: EntryDetailsOf<Section>): string[] {
  const facts: (details: EntryDetailsBySection[Section]) => CardDetailsUtil = ENTRY_DETAILS_FACTS[details.section];

  return facts(details).filter((fact): fact is string => Boolean(fact));
}
