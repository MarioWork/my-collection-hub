import { SidebarStartUtil } from '@app-types/utility';
import { useLocalStorage, type LocalStorageState } from '@hooks/useLocalStorage';
import { SIDEBAR_START_STORAGE_KEY } from '@utils/storageKeyUtils';

// The Settings preference for how the desktop sidebar opens; kept on this device, like the theme.
export function useSidebarStart(): LocalStorageState<SidebarStartUtil> {
  return useLocalStorage<SidebarStartUtil>(SIDEBAR_START_STORAGE_KEY, SidebarStartUtil.EXPANDED);
}
