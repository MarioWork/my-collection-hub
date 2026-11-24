import { HttpResponse } from 'msw/http';
import type { SectionUtil } from '@app-types/utility';
import { BAD_REQUEST_STATUS } from '@utils/httpStatusUtils';
import { VALIDATION_ERROR_CODE, VALIDATION_MESSAGE } from './mockResponses';
import { isSection, SECTION_QUERY_PARAM } from './mockStoreUtils';

// The API's words for a request that names no section, or one the app does not have (SECTION_REQUIRED_MESSAGE in
// api/src/lib/sections.ts), on the field the API names.
export const SECTION_REQUIRED_MESSAGE = 'Name a section: FUNKO, STATUES, BOOKS, MEDIA, GAMES, LEGO';
const SECTION_PATH = '/section';

// The 400 the API answers when `section` is missing or unknown, issue included.
export function sectionRequired(): Response {
  return HttpResponse.json(
    {
      code: VALIDATION_ERROR_CODE,
      message: VALIDATION_MESSAGE,
      issues: [{ path: SECTION_PATH, message: SECTION_REQUIRED_MESSAGE }],
    },
    { status: BAD_REQUEST_STATUS },
  );
}

// The section a request names (`?section=` on a list, `section` in a create body), or the API's 400 when it names
// none: every request names its section, none falls back to Funko.
export function readSection(value: unknown): SectionUtil | Response {
  return isSection(value) ? value : sectionRequired();
}

// The same for a list's `?section=`.
export function readQuerySection(request: Request): SectionUtil | Response {
  return readSection(new URL(request.url).searchParams.get(SECTION_QUERY_PARAM));
}
