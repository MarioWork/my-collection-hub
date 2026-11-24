import { createContext } from 'react';
import type { EntryMembershipsState } from '@hooks/useEntryMemberships';

// The funko's memberships for the Lists submenu, deep in the ⋯ menu. The page owns them (the menu unmounts when it
// closes), so the page can ask the last-copy question when the API refuses a removal.
export const FunkoListsContext = createContext<EntryMembershipsState | null>(null);
