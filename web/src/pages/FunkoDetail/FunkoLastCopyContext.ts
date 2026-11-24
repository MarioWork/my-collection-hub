import { createContext } from 'react';

// Opens the funko page's delete dialog as "This is the last copy of <name>": the Lists submenu, deep in the ⋯ menu,
// calls it when unticking the funko's only list.
export const FunkoLastCopyContext = createContext<() => void>(() => undefined);
