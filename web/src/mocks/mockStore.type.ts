// The rows of the in-memory mock store (mockStore.ts), shaped like the API's tables.
import type { EntryImageApiModel, PasskeyApiModel } from '@app-types/models';
import type {
  AuthStateUtil as AuthState,
  BookFormatUtil as BookFormat,
  FunkoTypeUtil as FunkoType,
  GameFormatUtil as GameFormat,
  ItemConditionUtil as ItemCondition,
  MediaFormatUtil as MediaFormat,
  MediaTypeUtil as MediaType,
  SectionUtil as Section,
} from '@app-types/utility';

export type MockRowWithId = { id: number };
export type MockSectionRow = { section: Section };
export type MockNamedRow = { id: number; name: string };
export type MockCategoryRow = { id: number; section: Section; name: string; createdAt: string; updatedAt: string };
export type MockSeriesRow = { id: number; section: Section; name: string; createdAt: string; updatedAt: string };
export type MockTagRow = {
  id: number;
  section: Section;
  name: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};
export type MockCollectionRow = {
  id: number;
  section: Section;
  name: string;
  notes: string | null;
  isDefault: boolean;
  // Owned and the Wishlist of each section, like the API's `is_built_in`.
  isBuiltIn: boolean;
  createdAt: string;
  updatedAt: string;
};
// A funko is an entry of the Funko section, like the API's `entries` row.
export type MockFunkoRow = {
  id: number;
  section: Section;
  name: string;
  number: string;
  type: FunkoType;
  categoryId: number;
  seriesId: number;
  isChase: boolean;
  exclusive: string;
  barcode: string | null;
  createdAt: string;
  updatedAt: string;
};
// A statue is an entry of the Statues section; only the name is required.
export type MockStatueRow = {
  id: number;
  section: Section;
  name: string;
  categoryId: number | null;
  makerId: number | null;
  scaleId: number | null;
  createdAt: string;
  updatedAt: string;
};
// A title is an entry of the Media section; only the name is required.
export type MockMediaTitleRow = {
  id: number;
  section: Section;
  name: string;
  categoryId: number | null;
  type: MediaType | null;
  format: MediaFormat | null;
  year: number | null;
  createdAt: string;
  updatedAt: string;
};
// A game is an entry of the Games section; only the name is required. Its category is its genre.
export type MockGameRow = {
  id: number;
  section: Section;
  name: string;
  categoryId: number | null;
  platformId: number | null;
  format: GameFormat | null;
  year: number | null;
  createdAt: string;
  updatedAt: string;
};
// A Lego set is an entry of the Lego section; only the name is required. Its category is its theme.
export type MockLegoSetRow = {
  id: number;
  section: Section;
  name: string;
  categoryId: number | null;
  setNumber: string | null;
  pieceCount: number | null;
  year: number | null;
  createdAt: string;
  updatedAt: string;
};
// A book is an entry of the Books section; only the name is required. The ISBN is stored without hyphens.
export type MockBookRow = {
  id: number;
  section: Section;
  name: string;
  categoryId: number | null;
  authorId: number | null;
  seriesId: number | null;
  isbn: string | null;
  format: BookFormat | null;
  volumeNumber: number | null;
  createdAt: string;
  updatedAt: string;
};
// What every section's entry has, read from any section's entry row (mockEntries.ts).
export type MockEntryRow = {
  id: number;
  section: Section;
  name: string;
  categoryId: number | null;
  createdAt: string;
};
// One value of a managed list (a maker, a scale): its section and name, unique within it.
export type MockManagedValueRow = { id: number; section: Section; name: string; createdAt: string; updatedAt: string };
// An image of an entry of any section.
export type MockImageRow = EntryImageApiModel & { entryId: number };
export type MockItemRow = {
  id: number;
  collectionId: number;
  // The entry (of any section) it is a copy of.
  entryId: number;
  quantity: number;
  condition: ItemCondition | null;
  purchasePriceCents: number | null;
  purchaseCurrency: string;
  purchasedAt: string | null;
  notes: string | null;
  tagIds: number[];
  createdAt: string;
  updatedAt: string;
};

export type MockPasskeyRow = PasskeyApiModel;
// The one user and this browser's session. `isSignInRecent`: signed in within the last 10 minutes, which changing a
// passkey or the password needs (the API answers 403 REAUTH_REQUIRED otherwise). `username` and `password` stay null
// until a password is set; the mocks keep the password as typed (the API keeps only an argon2id hash).
export type MockAuth = {
  state: AuthState;
  userName: string;
  username: string | null;
  password: string | null;
  isSignInRecent: boolean;
  passkeys: MockPasskeyRow[];
};

// The collections a seeded copy goes in: every section's two from the API's migrations.
export type MockSeedCollectionName = 'Owned' | 'Wishlist';

// A copy of an entry in its section's Owned or Wishlist, the entry and tags named by their names, as in
// api/prisma/seedData/.
export type MockSeedItem = {
  entry: string;
  collection: MockSeedCollectionName;
  quantity?: number;
  condition?: ItemCondition;
  priceCents?: number;
  purchasedAt?: string;
  tags?: string[];
  notes?: string;
};

// How many placeholder images a seeded entry gets (one when it says nothing, none for 0).
export type MockSeedImageCount = { imageCount?: number };

// A seed row of any section, as far as its images care: its name and image count.
export type MockSeedEntry = MockSeedImageCount & { name: string };

// Where a section's rows start, after the tables' rows of the sections seeded before it.
export type SectionSeedStart = {
  entryId: number;
  categoryId: number;
  tagId: number;
  itemId: number;
  imageId: number;
  ownedCollectionId: number;
  wishlistCollectionId: number;
};

// What a section's seed made, for the store and for the next section's start.
export type SectionSeedRows = {
  entries: MockEntryRow[];
  categories: MockCategoryRow[];
  tags: MockTagRow[];
  items: MockItemRow[];
  images: MockImageRow[];
};

export type MockStore = {
  auth: MockAuth;
  categories: MockCategoryRow[];
  series: MockSeriesRow[];
  tags: MockTagRow[];
  collections: MockCollectionRow[];
  funkos: MockFunkoRow[];
  statues: MockStatueRow[];
  makers: MockManagedValueRow[];
  scales: MockManagedValueRow[];
  mediaTitles: MockMediaTitleRow[];
  games: MockGameRow[];
  platforms: MockManagedValueRow[];
  books: MockBookRow[];
  authors: MockManagedValueRow[];
  legoSets: MockLegoSetRow[];
  images: MockImageRow[];
  items: MockItemRow[];
};
