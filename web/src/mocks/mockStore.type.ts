// The rows of the in-memory mock store (mockStore.ts), shaped like the API's tables.
import type { EntryImageApiModel, PasskeyApiModel } from '@app-types/models';
import type {
  AuthStateUtil as AuthState,
  BookFormatUtil as BookFormat,
  FunkoTypeUtil as FunkoType,
  ItemConditionUtil as ItemCondition,
  MediaFormatUtil as MediaFormat,
  MediaTypeUtil as MediaType,
  SectionUtil as Section,
} from '@app-types/utility';

export type MockRowWithId = { id: number };
export type MockSectionRow = { section: Section };
// The `section` a create body may carry; the web's own request types leave it out (the API then answers Funko).
export type MockSectionBody = { section?: Section };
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
  platformId: number | null;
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
  platforms: MockManagedValueRow[];
  books: MockBookRow[];
  authors: MockManagedValueRow[];
  legoSets: MockLegoSetRow[];
  images: MockImageRow[];
  items: MockItemRow[];
};
