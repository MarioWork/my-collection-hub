import type { ImageEntryApiModel } from './imageEntryApiModel.type';

// One stored image as GET /images lists it: an image row with its entry, or a loose file on disk no entry uses.
export interface ImageListEntryApiModel {
  // "<folder>/<fileKey>": unique for rows and loose files alike.
  key: string;
  // The entry the image belongs to; null for a loose file.
  id: number | null;
  entry: ImageEntryApiModel | null;
  fileName: string;
  width: number | null;
  height: number | null;
  sizeBytes: number;
  // How many of the three stored sizes are on disk (3 when all is well).
  sizeCount: number;
  isMain: boolean;
  // Rows: when it was uploaded. Loose files: when the file was last written.
  createdAt: string;
  url: string | null;
  mediumUrl: string | null;
  smallUrl: string | null;
  placeholder: string | null;
}
