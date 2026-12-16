// The shapes of the example data in this folder. Every name (category, maker, tag...) must be in its section's lists.
import type { BookFormat } from '../../src/modules/books/books.type.ts';
import type { ItemCondition } from '../../src/modules/collections/collections.type.ts';
import type { FunkoType } from '../../src/modules/funkos/funkos.type.ts';
import type { GameFormat } from '../../src/modules/games/games.type.ts';
import type { MediaFormat, MediaType } from '../../src/modules/media/media.type.ts';

// A copy of an entry in a section's "Owned" or "Wishlist", the entry named by its name (unique in its section).
export type SeedItem = {
  entry: string;
  // Funko only: the chase figure of that name, not the regular one.
  isChase?: boolean;
  collection: string;
  quantity?: number;
  condition?: ItemCondition;
  priceCents?: number;
  purchasedAt?: string;
  tags?: string[];
  notes?: string;
};

// How many placeholder images a section's entries get: one unless the section or the row says otherwise (0 for none).
export type SeedImageCount = { imageCount?: number };

export type SeedFunko = {
  name: string;
  number: string;
  category: string;
  series: string;
  type?: FunkoType;
  isChase?: boolean;
  exclusive?: string;
  barcode?: string;
};

export type SeedStatue = SeedImageCount & { name: string; category?: string; maker?: string; scale?: string };

export type SeedMediaTitle = SeedImageCount & {
  name: string;
  category?: string;
  type?: MediaType;
  format?: MediaFormat;
  year?: number;
};

export type SeedGame = SeedImageCount & {
  name: string;
  genre?: string;
  platform?: string;
  format?: GameFormat;
  year?: number;
};

export type SeedLegoSet = SeedImageCount & {
  name: string;
  theme?: string;
  setNumber?: string;
  pieceCount?: number;
  year?: number;
};

export type SeedBook = SeedImageCount & {
  name: string;
  category?: string;
  author?: string;
  series?: string;
  isbn?: string;
  format?: BookFormat;
  volumeNumber?: number;
};
