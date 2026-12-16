import { useMemo } from 'react';
import { useApiQuery } from './useApiQuery';

/**
 * Free banner spaces per placement (GET /api/banners/availability).
 * free = total spaces − banners that are Approved, Paid or Live. Set the real totals in server/.env (SLOTS).
 * Returns { byId, data, ... }: byId['home-middle'] = { id, name, total, taken, free }.
 */
export function useSpaces() {
  const query = useApiQuery('spaceAvailability');
  const byId = useMemo(
    () => Object.fromEntries((query.data?.placements ?? []).map((placement) => [placement.id, placement])),
    [query.data],
  );
  return { ...query, byId };
}

/** Puts the live free-space numbers onto board slots with the same id, so every screen shows ONE number. */
export function mergeSpaces(slots, byId) {
  return slots.map((slot) => {
    const space = byId[slot.id];
    if (!space || !space.total) return slot;
    return {
      ...slot,
      places: space.total,
      taken: space.taken,
      statusLabel: space.free === 0 ? 'Fully booked' : `${space.free} of ${space.total} free`,
    };
  });
}

export const spacesText = (space) =>
  space.free === 0 ? 'Fully booked' : `${space.free} of ${space.total} ${space.total === 1 ? 'space' : 'spaces'} free`;
