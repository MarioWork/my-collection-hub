import { SidebarSectionsStartUtil } from '@app-types/utility';
import { useLocalStorage, type LocalStorageState } from '@hooks/useLocalStorage';

export const SIDEBAR_SECTIONS_START_STORAGE_KEY = 'sidebar.sectionsStart';

// The Settings preference for how the navigation's section groups open; kept on this device, like the sidebar's.
export function useSidebarSectionsStart(): LocalStorageState<SidebarSectionsStartUtil> {
  return useLocalStorage<SidebarSectionsStartUtil>(
    SIDEBAR_SECTIONS_START_STORAGE_KEY,
    SidebarSectionsStartUtil.COLLAPSED,
  );
}
