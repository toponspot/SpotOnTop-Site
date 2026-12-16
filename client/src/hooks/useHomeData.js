import { getStats, homeDemoPayload } from '../demo-data/statsEngine';
import { API_CONFIG } from '../config/api.config';
import { useApiQuery } from './useApiQuery';

/**
 * ONE data object for the whole Home page (spec section 6: "the hero, board and graphs must show the same value for the
 * same thing at the same moment"). Live mode: the server's daily_stats. Demo mode: the existing demo engine, tagged
 * "Sample data · demo". Demo and real numbers are never mixed.
 */
export function useHomeData(range = 7) {
  const query = useApiQuery('homeStats', { range }, { pollInterval: API_CONFIG.polling.heroStats });
  let data = query.data;
  // The backend answers { mode: 'demo' } without numbers while DATA_MODE = demo: the site keeps its demo generator.
  if (data && data.mode !== 'live' && !data.today) data = { ...homeDemoPayload(getStats(Date.now()), range), liveSince: '' };
  return { ...query, data };
}
