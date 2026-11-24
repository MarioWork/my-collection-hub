import { array, number, string } from 'yup';

// The API's cap on every entry's name, in any section.
export const ENTRY_NAME_MAX_LENGTH = 150;

// Every entry's name: required, trimmed, capped. The forms and the services' payload schemas share it.
export const entryNameSchema = string()
  .trim()
  .required('Name is required')
  .max(ENTRY_NAME_MAX_LENGTH, `Name must be at most ${ENTRY_NAME_MAX_LENGTH} characters`);

// An optional pick from a managed list (a category, maker, author, platform...) in a payload: null when none.
export const optionalIdSchema = number().integer().positive().nullable().defined();

// The API's cap on how many collections a new entry names at once.
export const NEW_ENTRY_COLLECTIONS_MAX = 50;

export const NO_COLLECTION_MESSAGE = 'Pick at least one collection';

// The collections a new entry's first copies go in: at least one, since an entry exists only while it has a copy in
// a collection of its section. The Add forms and the services' create schemas share it.
export const newEntryCollectionIdsSchema = array(number().integer().positive().required())
  .required(NO_COLLECTION_MESSAGE)
  .min(1, NO_COLLECTION_MESSAGE)
  .max(NEW_ENTRY_COLLECTIONS_MAX);
