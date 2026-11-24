import { SectionUtil } from '@app-types/utility';
import { StatueApiSearchFields } from '@services/statueService/statueService';
import { filterEntries, isOneOf, nameOf, orderBySharedSort, type MockEntryFilterFields } from './mockEntryFilters';
import { mockStore } from './mockStore';
import type { MockStatueRow } from './mockStore.type';
import { nextId, nowIso } from './mockStoreUtils';

const FIELDS: MockEntryFilterFields = {
  query: StatueApiSearchFields.QUERY,
  categoryId: StatueApiSearchFields.CATEGORY_ID,
  collectionId: StatueApiSearchFields.COLLECTION_ID,
  tagId: StatueApiSearchFields.TAG_ID,
  hasTags: StatueApiSearchFields.HAS_TAGS,
  hasImages: StatueApiSearchFields.HAS_IMAGES,
};

// What a word may hit in a statue besides the shared fields, as the Statues list handler reads it.
const makerName = (statue: MockStatueRow) => [nameOf(mockStore.makers, statue.makerId)];

// A section's extra way for a word to hit a statue.
type StatueWordMatch = (statue: MockStatueRow, word: string) => boolean;

// A Statues row with a name: a category or collection.
type StatuesNamedRow = { id: number; name: string; section: SectionUtil };

function namesFor(params: Record<string, string>, matchesWord?: StatueWordMatch) {
  return filterEntries(mockStore.statues, new URLSearchParams(params), FIELDS, makerName, matchesWord).map(
    (statue) => statue.name,
  );
}

function statuesIdOf(rows: StatuesNamedRow[], name: string): number {
  const row = rows.find((candidate) => candidate.name === name && candidate.section === SectionUtil.STATUES);

  if (!row) throw new Error(`The seed's Statues "${name}" is missing`);

  return row.id;
}

// The statues with a copy in the Statues Owned, in store order.
function ownedStatueNames(): string[] {
  const ownedId = statuesIdOf(mockStore.collections, 'Owned');
  const ownedEntryIds = new Set(
    mockStore.items.filter((item) => item.collectionId === ownedId).map((item) => item.entryId),
  );

  return mockStore.statues.filter((statue) => ownedEntryIds.has(statue.id)).map((statue) => statue.name);
}

function stamps() {
  const now = nowIso();

  return { createdAt: now, updatedAt: now };
}

describe('filterEntries', () => {
  it('keeps every entry when the request sends no filter', () => {
    expect(namesFor({})).toHaveLength(mockStore.statues.length);
  });

  it('matches every search word, each against the name, category, own names or collection', () => {
    expect(namesFor({ [FIELDS.query]: 'marvel sideshow mark' })).toEqual(['Iron Man Mark III']);
    expect(namesFor({ [FIELDS.query]: 'OWNED' })).toEqual(ownedStatueNames());
    expect(namesFor({ [FIELDS.query]: 'marvel nothing-like-this' })).toEqual([]);
  });

  it('lets a word hit some other way when the section says so', () => {
    const isGrootCode: StatueWordMatch = (statue, word) => word === 'g-1' && statue.name === 'Groot';

    expect(namesFor({ [FIELDS.query]: 'g-1' }, isGrootCode)).toEqual(['Groot']);
  });

  it('narrows to any of the category ids sent', () => {
    const marvelId = statuesIdOf(mockStore.categories, 'Marvel');

    const marvelStatues = mockStore.statues
      .filter((statue) => statue.categoryId === marvelId)
      .map((statue) => statue.name);

    expect(marvelStatues).toContain('Groot');
    expect(namesFor({ [FIELDS.categoryId]: String(marvelId) })).toEqual(marvelStatues);
  });

  it('narrows to the entries with an item in any of the collections sent', () => {
    const ownedId = statuesIdOf(mockStore.collections, 'Owned');

    expect(namesFor({ [FIELDS.collectionId]: `${ownedId},999` })).toEqual(ownedStatueNames());
  });

  it('narrows to the entries with an item carrying any of the tags sent', () => {
    const tagId = nextId(mockStore.tags);
    const ironMan = mockStore.statues.find((statue) => statue.name === 'Iron Man Mark III');
    const ironManItem = mockStore.items.find((item) => item.entryId === ironMan?.id);

    if (!ironManItem) throw new Error('The seed’s Iron Man item is missing');

    mockStore.tags.push({ id: tagId, section: SectionUtil.STATUES, name: 'Signed', notes: null, ...stamps() });
    ironManItem.tagIds = [tagId];

    expect(namesFor({ [FIELDS.tagId]: String(tagId) })).toEqual(['Iron Man Mark III']);
    expect(namesFor({ [FIELDS.query]: 'signed' })).toEqual(['Iron Man Mark III']);
  });

  it('splits the entries whose copies carry a tag from the rest when hasTags is sent', () => {
    const tagId = nextId(mockStore.tags);
    const ironMan = mockStore.statues.find((statue) => statue.name === 'Iron Man Mark III');
    const ironManItem = mockStore.items.find((item) => item.entryId === ironMan?.id);

    if (!ironManItem) throw new Error('The seed’s Iron Man item is missing');

    mockStore.tags.push({ id: tagId, section: SectionUtil.STATUES, name: 'Signed', notes: null, ...stamps() });
    ironManItem.tagIds = [tagId];

    expect(namesFor({ [FIELDS.hasTags]: 'true' })).toContain('Iron Man Mark III');
    expect(namesFor({ [FIELDS.hasTags]: 'false' })).not.toContain('Iron Man Mark III');
  });

  it('splits the entries with an image from the rest when hasImages is sent', () => {
    const groot = mockStore.statues.find((statue) => statue.name === 'Groot');
    mockStore.images = mockStore.images.filter((image) => image.entryId !== groot?.id);

    expect(namesFor({ [FIELDS.hasImages]: 'false' })).toContain('Groot');
    expect(namesFor({ [FIELDS.hasImages]: 'true' })).not.toContain('Groot');
  });
});

describe('orderBySharedSort', () => {
  const ROWS = [
    { name: 'Alpha Hulk', category: { name: 'Zebra' } },
    { name: 'Hulk Buster', category: null },
    { name: 'Hulk', category: { name: 'Apple' } },
  ];

  const namesIn = (params: Record<string, string>, query = '') =>
    orderBySharedSort(ROWS, new URLSearchParams(params), query)?.map((row) => row.name);

  it('puts the exact name first, then names starting with the search, by best match', () => {
    expect(namesIn({ sorting_fields: 'RELEVANCE' }, 'hulk')).toEqual(['Hulk', 'Hulk Buster', 'Alpha Hulk']);
    expect(namesIn({ sorting_fields: 'RELEVANCE', direction: 'DESC' }, 'hulk')).toEqual([
      'Alpha Hulk',
      'Hulk Buster',
      'Hulk',
    ]);
  });

  it('sorts by best match when a search is sent with no sort, the search trimmed first', () => {
    expect(namesIn({}, 'hulk')).toEqual(['Hulk', 'Hulk Buster', 'Alpha Hulk']);
    expect(namesIn({}, ' hulk ')).toEqual(['Hulk', 'Hulk Buster', 'Alpha Hulk']);
  });

  it('puts the entries with no category last either way by category', () => {
    expect(namesIn({ sorting_fields: 'CATEGORY' })).toEqual(['Hulk', 'Alpha Hulk', 'Hulk Buster']);
    expect(namesIn({ sorting_fields: 'CATEGORY', direction: 'DESC' })).toEqual(['Alpha Hulk', 'Hulk', 'Hulk Buster']);
  });

  it('leaves the order to the section when the sort is not a shared one', () => {
    expect(namesIn({ sorting_fields: 'YEAR' })).toBeUndefined();
    expect(namesIn({})).toBeUndefined();
  });
});

describe('isOneOf', () => {
  it('passes every value when the request sends no list', () => {
    expect(isOneOf(null, undefined)).toBe(true);
  });

  it('passes a value in the list, and never an empty one', () => {
    expect(isOneOf('VINYL', ['CD', 'VINYL'])).toBe(true);
    expect(isOneOf('DVD', ['CD', 'VINYL'])).toBe(false);
    expect(isOneOf(null, ['CD'])).toBe(false);
  });
});
