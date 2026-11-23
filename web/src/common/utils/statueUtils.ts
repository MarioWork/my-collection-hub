import { number, string } from 'yup';

// The API's cap on every entry's name.
export const STATUE_NAME_MAX_LENGTH = 150;

// How many statues a catalogue page holds.
export const STATUE_PAGE_SIZE = '24';

export const statueNameSchema = string()
  .trim()
  .required('Name is required')
  .max(STATUE_NAME_MAX_LENGTH, `Name must be at most ${STATUE_NAME_MAX_LENGTH} characters`);

// A category, maker or scale: optional, null when left empty.
export const statueOptionalIdSchema = number().integer().positive().nullable().defined();
