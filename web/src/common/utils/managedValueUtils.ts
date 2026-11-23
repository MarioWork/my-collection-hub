import { string } from 'yup';

// A maker's, a scale's (any managed list's) name: the API's cap.
export const MANAGED_VALUE_NAME_MAX_LENGTH = 100;

export const managedValueNameSchema = string()
  .trim()
  .required('Name is required')
  .max(MANAGED_VALUE_NAME_MAX_LENGTH, `Name must be at most ${MANAGED_VALUE_NAME_MAX_LENGTH} characters`);
