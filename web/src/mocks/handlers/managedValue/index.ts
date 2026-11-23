import addManagedValueHandler from './addManagedValue.mock.handler';
import deleteManagedValueHandler from './deleteManagedValue.mock.handler';
import listManagedValuesHandler from './listManagedValues.mock.handler';
import updateManagedValueHandler from './updateManagedValue.mock.handler';

export const managedValueMockHandlers = (baseUrl: string) => [
  ...listManagedValuesHandler(baseUrl),
  ...addManagedValueHandler(baseUrl),
  ...updateManagedValueHandler(baseUrl),
  ...deleteManagedValueHandler(baseUrl),
];
