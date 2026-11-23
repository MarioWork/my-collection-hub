import axios from 'axios';
import type { SuggestApiModel } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';

const BASE_SUGGEST_URL = '/suggest';
export const SUGGEST_QUERY_PARAM = 'q';
export const SUGGEST_SECTION_PARAM = 'section';
const SECTION_SEPARATOR = ',';

export default {
  // One request across the given sections (`?section=FUNKO,BOOKS`); each named hit says which section it is in.
  getSuggestions: async (query: string, sections: readonly SectionUtil[]): Promise<SuggestApiModel> => {
    const response = await axios.get<SuggestApiModel>(BASE_SUGGEST_URL, {
      params: { [SUGGEST_QUERY_PARAM]: query, [SUGGEST_SECTION_PARAM]: sections.join(SECTION_SEPARATOR) },
    });

    return response.data;
  },
};
