import axios from 'axios';
import type { StatsApiModel } from '@app-types/models';
import type { SectionUtil } from '@app-types/utility';

const BASE_STATS_URL = '/stats';

export default {
  // One section's totals: its home and its card on the global Home.
  getStats: async (section: SectionUtil): Promise<StatsApiModel> => {
    const response = await axios.get<StatsApiModel>(BASE_STATS_URL, { params: { section } });

    return response.data;
  },
};
