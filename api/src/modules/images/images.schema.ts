import { z } from 'zod';
import { PaginationQuerySchema, SORT_DIRECTIONS, paginatedResponseSchema } from '../../lib/pagination.ts';
import { BooleanQuerySchema, ContainsQuerySchema } from '../../lib/queryParams.ts';
import { SectionSchema } from '../../lib/sections.ts';

export const IMAGE_SORT_FIELDS = ['CREATION_DATE', 'SIZE', 'NAME'] as const;

export type ImageSortField = (typeof IMAGE_SORT_FIELDS)[number];

export const ListImagesQuerySchema = PaginationQuerySchema.extend({
  sorting_fields: z.enum(IMAGE_SORT_FIELDS).default('SIZE'),
  direction: z.enum(SORT_DIRECTIONS).default('DESC'),
  // Contains, in the entry's name or the file name.
  q: ContainsQuerySchema,
  // false: only files on disk that no image row points at (what `yarn images:prune` would delete); true: only the rows.
  hasEntry: BooleanQuerySchema.optional(),
  // Only that section's entries' images (so never a loose file, which has no entry). Absent: every section's.
  section: SectionSchema.optional(),
});

// The entry an image belongs to (a funko, a statue...), with its section so a link opens the right page. `code` is
// what tells it apart in its section: a funko's number, a Lego set's number, a book's ISBN; null for a statue or a
// title, and for an entry that left it empty.
const ImageEntrySchema = z.object({
  id: z.number().int(),
  section: SectionSchema,
  name: z.string(),
  code: z.string().nullable(),
});

export const ImageListEntrySchema = z
  .object({
    // "<folder>/<fileKey>": unique for rows and loose files alike.
    key: z.string(),
    // The entry image row; null for a loose file.
    id: z.number().int().nullable(),
    entry: ImageEntrySchema.nullable(),
    fileName: z.string(),
    width: z.number().int().nullable(),
    height: z.number().int().nullable(),
    // All of its stored sizes together.
    sizeBytes: z.number().int(),
    // How many of the three sizes are on disk (3 when all is well).
    sizeCount: z.number().int(),
    // Its entry's main image (the first one).
    isMain: z.boolean(),
    // Rows: when it was uploaded. Loose files: when the file was last written.
    createdAt: z.iso.datetime(),
    url: z.string().nullable(),
    mediumUrl: z.string().nullable(),
    smallUrl: z.string().nullable(),
    placeholder: z.string().nullable(),
  })
  .meta({ id: 'ImageListEntry' });

export const ImageListResponseSchema = paginatedResponseSchema(ImageListEntrySchema);

export const ImageGroupSchema = z
  .object({
    // The entry id, or "loose" for the files no entry uses.
    key: z.string(),
    entry: ImageEntrySchema.nullable(),
    imageCount: z.number().int(),
    sizeBytes: z.number().int(),
    newestCreatedAt: z.iso.datetime(),
    images: z.array(ImageListEntrySchema),
  })
  .meta({ id: 'ImageGroup' });

export const ImageGroupListResponseSchema = paginatedResponseSchema(ImageGroupSchema);

export type ListImagesQuery = z.infer<typeof ListImagesQuerySchema>;
export type ImageListEntry = z.infer<typeof ImageListEntrySchema>;
export type ImageListResponse = z.infer<typeof ImageListResponseSchema>;
export type ImageGroup = z.infer<typeof ImageGroupSchema>;
export type ImageGroupListResponse = z.infer<typeof ImageGroupListResponseSchema>;
