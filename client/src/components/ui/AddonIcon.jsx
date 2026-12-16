import { cn } from '../../utils/cn';

/** Thin-line icons for each add-on (from the Fix Pack, site/icons/addons). Inline so they take the current text colour. */
const PATHS = {
  banner: (
    <>
      <rect x="3" y="4" width="18" height="10" rx="2" />
      <path d="M8 20h8M12 14v6" />
    </>
  ),
  founder: (
    <>
      <path d="M4 5h7a3 3 0 013 3v11a2 2 0 00-2-2H4z" />
      <path d="M20 5h-3a3 3 0 00-3 3v11a2 2 0 012-2h4z" />
    </>
  ),
  newsletter: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>
  ),
  priority: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  report: <path d="M5 20V10M12 20V4M19 20v-7" />,
  social: (
    <>
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="18" cy="18" r="2.5" />
      <path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6" />
    </>
  ),
};

/** `name`: banner | founder | newsletter | priority | report | social (extra ids map to these). */
export function AddonIcon({ name, className }) {
  const glyph = PATHS[name] ?? PATHS.priority;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('h-5 w-5 shrink-0', className)}
    >
      {glyph}
    </svg>
  );
}
