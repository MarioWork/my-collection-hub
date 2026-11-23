import { number, string } from 'yup';

// The API's cap on every entry's name, in any section.
export const ENTRY_NAME_MAX_LENGTH = 150;

// Every entry's name: required, trimmed, capped. The forms and the services' payload schemas share it.
export const entryNameSchema = string()
  .trim()
  .required('Name is required')
  .max(ENTRY_NAME_MAX_LENGTH, `Name must be at most ${ENTRY_NAME_MAX_LENGTH} characters`);

// An optional pick from a managed list (a category, maker, author, platform...) in a payload: null when none.
export const optionalIdSchema = number().integer().positive().nullable().defined();
