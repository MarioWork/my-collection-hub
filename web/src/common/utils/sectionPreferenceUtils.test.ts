import { SectionMoveUtil, SectionUtil, type SectionPreferenceUtil } from '@app-types/utility';
import {
  DEFAULT_SECTION_PREFERENCES,
  isLastShownSection,
  moveSection,
  parseSectionPreferences,
  serializeSectionPreferences,
  visibleSectionsOf,
  setSectionShown,
} from './sectionPreferenceUtils';

const ALL_SHOWN_IN_ORDER = [
  SectionUtil.FUNKO,
  SectionUtil.STATUES,
  SectionUtil.MEDIA,
  SectionUtil.GAMES,
  SectionUtil.LEGO,
  SectionUtil.BOOKS,
];

const shownOnly = (section: SectionUtil): SectionPreferenceUtil[] =>
  DEFAULT_SECTION_PREFERENCES.map((preference) => ({ ...preference, isShown: preference.section === section }));

describe('parseSectionPreferences', () => {
  it('starts with every section shown, in the app’s order', () => {
    expect(visibleSectionsOf(parseSectionPreferences(null))).toEqual(ALL_SHOWN_IN_ORDER);
  });

  it('reads back what was saved', () => {
    const saved: SectionPreferenceUtil[] = [
      { section: SectionUtil.BOOKS, isShown: true },
      { section: SectionUtil.FUNKO, isShown: true },
      { section: SectionUtil.STATUES, isShown: true },
      { section: SectionUtil.MEDIA, isShown: false },
      { section: SectionUtil.GAMES, isShown: true },
      { section: SectionUtil.LEGO, isShown: true },
    ];

    expect(parseSectionPreferences(serializeSectionPreferences(saved))).toEqual(saved);
  });

  it('falls back to the default when the stored value is not readable', () => {
    expect(parseSectionPreferences('not json')).toEqual(DEFAULT_SECTION_PREFERENCES);
    expect(parseSectionPreferences('{"a":1}')).toEqual(DEFAULT_SECTION_PREFERENCES);
  });

  it('drops unknown and repeated sections, and adds missing ones at the end, shown', () => {
    const stored = JSON.stringify([
      { section: SectionUtil.LEGO, isShown: false },
      { section: 'TOYS', isShown: true },
      { section: SectionUtil.LEGO, isShown: true },
      { section: SectionUtil.BOOKS, isShown: true },
    ]);

    expect(parseSectionPreferences(stored)).toEqual([
      { section: SectionUtil.LEGO, isShown: false },
      { section: SectionUtil.BOOKS, isShown: true },
      { section: SectionUtil.FUNKO, isShown: true },
      { section: SectionUtil.STATUES, isShown: true },
      { section: SectionUtil.MEDIA, isShown: true },
      { section: SectionUtil.GAMES, isShown: true },
    ]);
  });

  it('shows every section again when the stored value hides them all', () => {
    const stored = JSON.stringify(DEFAULT_SECTION_PREFERENCES.map(({ section }) => ({ section, isShown: false })));

    expect(visibleSectionsOf(parseSectionPreferences(stored))).toEqual(ALL_SHOWN_IN_ORDER);
  });
});

describe('moveSection', () => {
  it('moves a section one place up or down', () => {
    const movedUp = moveSection(DEFAULT_SECTION_PREFERENCES, SectionUtil.MEDIA, SectionMoveUtil.UP);
    const movedDown = moveSection(DEFAULT_SECTION_PREFERENCES, SectionUtil.MEDIA, SectionMoveUtil.DOWN);

    expect(visibleSectionsOf(movedUp)).toEqual([
      SectionUtil.FUNKO,
      SectionUtil.MEDIA,
      SectionUtil.STATUES,
      SectionUtil.GAMES,
      SectionUtil.LEGO,
      SectionUtil.BOOKS,
    ]);
    expect(visibleSectionsOf(movedDown)).toEqual([
      SectionUtil.FUNKO,
      SectionUtil.STATUES,
      SectionUtil.GAMES,
      SectionUtil.MEDIA,
      SectionUtil.LEGO,
      SectionUtil.BOOKS,
    ]);
  });

  it('stops at either end', () => {
    expect(moveSection(DEFAULT_SECTION_PREFERENCES, SectionUtil.FUNKO, SectionMoveUtil.UP)).toEqual(
      DEFAULT_SECTION_PREFERENCES,
    );
    expect(moveSection(DEFAULT_SECTION_PREFERENCES, SectionUtil.BOOKS, SectionMoveUtil.DOWN)).toEqual(
      DEFAULT_SECTION_PREFERENCES,
    );
  });
});

describe('setSectionShown', () => {
  it('hides and shows a section, keeping its place', () => {
    const hidden = setSectionShown(DEFAULT_SECTION_PREFERENCES, SectionUtil.STATUES, false);

    expect(visibleSectionsOf(hidden)).not.toContain(SectionUtil.STATUES);
    expect(setSectionShown(hidden, SectionUtil.STATUES, true)).toEqual(DEFAULT_SECTION_PREFERENCES);
  });

  it('never hides the last shown section', () => {
    const onlyLego = shownOnly(SectionUtil.LEGO);

    expect(isLastShownSection(onlyLego, SectionUtil.LEGO)).toBe(true);
    expect(isLastShownSection(onlyLego, SectionUtil.FUNKO)).toBe(false);
    expect(setSectionShown(onlyLego, SectionUtil.LEGO, false)).toEqual(onlyLego);
  });
});
