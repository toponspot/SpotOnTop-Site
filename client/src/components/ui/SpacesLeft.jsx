import { cn } from '../../utils/cn';
import { spacesText, useSpaces } from '../../hooks/useSpaces';
import { DemoBadge } from './DemoBadge';
import { Kicker } from './SectionHeader';

/** Small badge next to a price card: "2 of 4 spaces free" (yellow, navy text) or "Fully booked" (grey). Renders nothing until known. */
export function SpacesBadge({ id, className }) {
  const { byId } = useSpaces();
  const space = byId[id];
  if (!space || !space.total) return null;
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center rounded-md border px-2.5 py-[3px] text-[11px] font-extrabold uppercase tracking-[0.06em]',
        space.free === 0 ? 'border-line-strong text-fg-subtle' : 'border-sun bg-sun text-night',
        className,
      )}
    >
      {spacesText(space)}
    </span>
  );
}

/** The full "Spaces left" list with a bar per placement. */
export function SpacesLeftList({ className }) {
  const { data, byId } = useSpaces();
  const rows = data?.placements ?? [];
  if (!rows.length) return null;
  return (
    <div className={cn('rounded-lg border border-line bg-ink-800 p-5 sm:p-6', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Kicker>Spaces left</Kicker>
        <DemoBadge data={data} />
      </div>
      <ul className="mt-5 grid gap-x-10 gap-y-4 md:grid-cols-2">
        {rows.map((row) => {
          const space = byId[row.id];
          const pct = space.total ? Math.round((space.taken / space.total) * 100) : 0;
          return (
            <li key={row.id} className="text-[13px]">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-semibold text-fg">{row.name}</span>
                <span className={cn('font-extrabold', space.free === 0 ? 'text-fg-subtle' : 'text-accent')}>{spacesText(space)}</span>
              </div>
              <span className="mt-2 block h-1.5 overflow-hidden bg-line" aria-hidden="true">
                <span className="block h-full bg-brand" style={{ width: `${pct}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
