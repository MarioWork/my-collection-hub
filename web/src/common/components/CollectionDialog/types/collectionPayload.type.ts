import type { CreateCollection } from '@services/collectionService/collectionService.type';

// What the form sends: a collection without its section, which the action takes from the page it was made on.
export type CollectionPayload = Omit<CreateCollection, 'section'>;
