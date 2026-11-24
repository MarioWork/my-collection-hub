import type { SectionUtil } from '@app-types/utility';
import type { BookApiModel } from './bookApiModel.type';
import type { FunkoSummaryApiModel } from './funkoSummaryApiModel.type';
import type { GameApiModel } from './gameApiModel.type';
import type { LegoSetApiModel } from './legoSetApiModel.type';
import type { MediaTitleApiModel } from './mediaTitleApiModel.type';
import type { StatueApiModel } from './statueApiModel.type';

// Each section's own facts of an entry, as an item carries them beside the shared entry summary.
export type EntryDetailsBySection = {
  [SectionUtil.FUNKO]: Pick<FunkoSummaryApiModel, 'number' | 'type' | 'series' | 'isChase' | 'exclusive'>;
  [SectionUtil.STATUES]: Pick<StatueApiModel, 'maker' | 'scale'>;
  [SectionUtil.BOOKS]: Pick<BookApiModel, 'author' | 'series' | 'format' | 'volumeNumber'>;
  [SectionUtil.MEDIA]: Pick<MediaTitleApiModel, 'type' | 'format' | 'year'>;
  [SectionUtil.GAMES]: Pick<GameApiModel, 'platform' | 'format' | 'year'>;
  [SectionUtil.LEGO]: Pick<LegoSetApiModel, 'setNumber' | 'pieceCount' | 'year'>;
};

// One section's details, tagged with that section.
export type EntryDetailsOf<Section extends SectionUtil> = { section: Section } & EntryDetailsBySection[Section];

// Any section's details: `section` tells which.
export type EntryDetailsApiModel = { [Section in SectionUtil]: EntryDetailsOf<Section> }[SectionUtil];
