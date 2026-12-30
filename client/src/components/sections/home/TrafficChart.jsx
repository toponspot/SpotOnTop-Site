import { useRef, useState } from 'react';
import { useInView } from '../../../hooks/useInView';
import { cn } from '../../../utils/cn';
import { formatNumber } from '../../../utils/currency';

const dayLabel = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

/** Visits per day for the chosen range (7 / 30 / 90 days). Hover, tap or use the arrow keys to inspect a day. */
export function TrafficChart({ series = [], rangeLabel }) {
  const chartRef = useRef(null);
  const [drawRef, drawn] = useInView({ threshold: 0.3 });
  const [inspected, setInspected] = useState(null);
  // The wrapper (and its in-view ref) is always rendered, so the line can draw once the data arrives.
  if (!series.length) return <div ref={drawRef} className="mt-4 h-28 sm:h-48" />;
  const values = series.map((d) => d.visits);
  const last = values.length - 1;
  const shown = inspected ?? last;
  const min = Math.min(...values), range = Math.max(...values) - min || 1;
  const x = (i) => (last ? (i / last) * 100 : 50);
  const y = (v) => 10 + (1 - (v - min) / range) * 80;
  const line = `M${values.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(' L')}`;
  const inspectAt = (clientX) => {
    const r = chartRef.current?.getBoundingClientRect(); if (!r?.width) return;
    setInspected(Math.min(last, Math.max(0, Math.round(((clientX - r.left) / r.width) * last))));
  };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setInspected(Math.max(0, shown - 1)); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); setInspected(Math.min(last, shown + 1)); }
    else if (e.key === 'Escape') setInspected(null);
  };
  return (
    <div ref={drawRef}>
      <p className="sr-only" aria-live="polite">{formatNumber(values[shown])} visits on {dayLabel(series[shown].day)}</p>
      <div
        ref={chartRef}
        tabIndex={0}
        role="img"
        aria-label={`Visits per day, ${rangeLabel}. From ${formatNumber(min)} to ${formatNumber(Math.max(...values))}. Use the arrow keys to inspect a day.`}
        onKeyDown={onKeyDown}
        onPointerMove={(e) => inspectAt(e.clientX)}
        onPointerDown={(e) => inspectAt(e.clientX)}
        onPointerLeave={() => setInspected(null)}
        onBlur={() => setInspected(null)}
        className="relative mt-4 h-28 cursor-crosshair sm:h-48"
      >
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"
          className={cn('pointer-events-none absolute inset-0 h-full w-full overflow-visible transition-[clip-path] duration-[1100ms] ease-out', drawn ? '[clip-path:inset(-4px_-4px_-4px_0)]' : '[clip-path:inset(-4px_100%_-4px_0)]')}>
          <defs>
            <linearGradient id="home-traffic-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(var(--brand))" stopOpacity="0.22" />
              <stop offset="100%" stopColor="rgb(var(--brand))" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={`${line} L100,100 L0,100 Z`} fill="url(#home-traffic-fill)" />
          <path d={line} fill="none" className="stroke-brand" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {inspected !== null && (
          <>
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-line-strong" style={{ left: `${x(shown)}%` }} />
            <span aria-hidden="true" style={{ left: `${x(shown)}%` }}
              className={cn('pointer-events-none absolute -top-1 -translate-y-full whitespace-nowrap rounded border border-line bg-ink-850 px-2.5 py-1 text-xs font-semibold text-fg', x(shown) < 15 ? 'translate-x-0' : x(shown) > 85 ? '-translate-x-full' : '-translate-x-1/2')}>
              {formatNumber(values[shown])} visits · {dayLabel(series[shown].day)}
            </span>
          </>
        )}
        <span aria-hidden="true" className="pointer-events-none absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand" style={{ left: `${x(shown)}%`, top: `${y(values[shown])}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-xs text-fg-muted" aria-hidden="true">
        <span>{dayLabel(series[0].day)}</span>
        <span>today</span>
      </div>
    </div>
  );
}
