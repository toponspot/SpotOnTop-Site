import { cn } from '../../utils/cn';

/**
 * Spot On Top logo, exactly as supplied in the logo pack (never redrawn or stretched).
 * Both versions are in the page and CSS shows the one for the current theme, so switching theme never flashes.
 * The size is set by the caller as a height; `tagline` picks the version with "Be seen on top" under the name.
 */
export function Logo({ className, tagline = false }) {
  const file = tagline ? 'logo-tagline' : 'logo';
  return (
    <span className="inline-block">
      <img src={`/brand/${file}-light.svg`} width="440" height="100" alt="Spot On Top" className={cn('on-light w-auto', className)} />
      <img src={`/brand/${file}-dark.svg`} width="440" height="100" alt="Spot On Top" className={cn('on-dark w-auto', className)} />
    </span>
  );
}
