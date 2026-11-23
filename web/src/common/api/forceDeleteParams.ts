// The query param every entry delete takes to remove the entry from its collections first (`?force=true`); without
// it, an entry in a collection answers 409 IN_COLLECTIONS. The services send it, the mocks read it.
export const FORCE_PARAM = 'force';
export const FORCE_VALUE = 'true';
