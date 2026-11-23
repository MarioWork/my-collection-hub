import { getAllCollections, getAllTags } from '@api/optionLists';
import { SectionUtil } from '@app-types/utility';
import authService from '@services/authService/authService';

// Settings sits outside every section; its Add defaults are the Funko Add's, so it reads Funko's lists by name.
const ADD_DEFAULTS_SECTION = SectionUtil.FUNKO;

export async function loader() {
  const [collections, tags, passkeys] = await Promise.all([
    getAllCollections(ADD_DEFAULTS_SECTION),
    getAllTags(ADD_DEFAULTS_SECTION),
    authService.getPasskeys(),
  ]);

  return { collections, tags, passkeys: passkeys.data };
}
