import ITEMS from './site_content.json';
import { DRAFTS, FINAL } from './pageContent';

const BY_ID = Object.fromEntries(ITEMS.map((item) => [item.id, item]));

/** The slot's description from the content fill list (label, owner, limit, guidance, status). */
export const fillInfo = (id) => BY_ID[id] ?? { id, label: id, owner: '', limit: '', guide: '', status: 'FILL' };

/** Final text if set, else the spec's draft, else '' (still to be supplied). Can be a string or a list. */
export function fillText(id) {
  if (FINAL[id] !== undefined && FINAL[id] !== '') return FINAL[id];
  if (BY_ID[id]?.final) return BY_ID[id].final;
  return DRAFTS[id] ?? '';
}
