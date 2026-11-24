import type { SectionUtil } from '@app-types/utility';
import type { BookApiModel } from './bookApiModel.type';
import type { EntrySummaryApiModel } from './entrySummaryApiModel.type';
import type { FunkoSummaryApiModel } from './funkoSummaryApiModel.type';
import type { LegoSetApiModel } from './legoSetApiModel.type';
import type { MediaTitleApiModel } from './mediaTitleApiModel.type';
import type { StatueApiModel } from './statueApiModel.type';

// What each section's search hit carries besides the shared fields: the details its own search looks at. A new
// section adds its details here (the mapped types below fail to compile until it does).
type SuggestEntryDetailsApiModel = {
  [SectionUtil.FUNKO]: Pick<FunkoSummaryApiModel, 'number' | 'type' | 'isChase' | 'exclusive' | 'series'>;
  [SectionUtil.STATUES]: Pick<StatueApiModel, 'maker' | 'scale'>;
  [SectionUtil.BOOKS]: Pick<BookApiModel, 'author' | 'series' | 'volumeNumber' | 'isbn' | 'format'>;
  [SectionUtil.MEDIA]: Pick<MediaTitleApiModel, 'type' | 'format' | 'platform' | 'year'>;
  [SectionUtil.LEGO]: Pick<LegoSetApiModel, 'setNumber' | 'year'>;
};

// One section's search hit.
export type SuggestEntryOfApiModel<Section extends SectionUtil> = EntrySummaryApiModel & {
  section: Section;
} & SuggestEntryDetailsApiModel[Section];

// A search hit of any section, told apart by `section`.
export type SuggestEntryApiModel = { [Section in SectionUtil]: SuggestEntryOfApiModel<Section> }[SectionUtil];
