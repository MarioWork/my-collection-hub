import { Prisma } from '../generated/prisma/client.ts';

const LIKE_ESCAPE = '\\';
const LIKE_SPECIALS = /[\\%_]/g;

type ContainsFilter = { contains: string; mode: 'insensitive' };
type EqualsFilter = { equals: string; mode: 'insensitive' };
type StartsWithFilter = { startsWith: string; mode: 'insensitive' };

// The user's text with `%`, `_` and `\` escaped, so they match themselves. Prisma's `contains` passes them through
// to LIKE as wildcards (verified on Prisma 7.10), and backslash is Postgres's default LIKE escape.
export function escapeLike(text: string): string {
  return text.replace(LIKE_SPECIALS, (character) => `${LIKE_ESCAPE}${character}`);
}

// A Prisma filter: the field contains the text, ignoring case (ILIKE).
export function containsText(text: string): ContainsFilter {
  return { contains: escapeLike(text), mode: 'insensitive' };
}

// A Prisma filter: the field is the text, ignoring case. Prisma runs an insensitive `equals` as ILIKE too, so
// `_` would match any character without the escape (verified on Prisma 7.10).
export function equalsText(text: string): EqualsFilter {
  return { equals: escapeLike(text), mode: 'insensitive' };
}

// A Prisma filter: the field starts with the text, ignoring case (ILIKE 'text%').
export function startsWithText(text: string): StartsWithFilter {
  return { startsWith: escapeLike(text), mode: 'insensitive' };
}

// The same match for a raw query: `column ILIKE '%text%'`.
export function ilikeContains(column: Prisma.Sql, text: string): Prisma.Sql {
  return Prisma.sql`${column} ilike ${`%${escapeLike(text)}%`}`;
}
