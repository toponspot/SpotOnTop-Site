/**
 * DEMO DATA · GET /api/banners/availability
 * Free banner spaces per placement: total, taken, free. Same ids as the backend (SLOTS in server/.env).
 * Board placements read their totals from slots.js; founder-story and report are PLACEHOLDERS
 * until the owner confirms the real numbers.
 */
import { SLOTS } from './slots.js';

const fromSlot = (id, name) => {
  const slot = SLOTS.find((item) => item.id === id);
  return { id, name, total: slot.places, taken: slot.taken, free: Math.max(0, slot.places - slot.taken) };
};

export const SPACES = {
  mode: 'demo',
  badge: 'Sample data · demo',
  placements: [
    fromSlot('home-top', 'Home top banner'),
    fromSlot('home-middle', 'Home middle banner'),
    fromSlot('article-inline', 'Article inline'),
    fromSlot('newsletter', 'Newsletter mention'),
    { id: 'founder-story', name: 'Founder story', total: 2, taken: 0, free: 2 },
    { id: 'report', name: 'Monthly report mention', total: 4, taken: 0, free: 4 },
  ],
};
