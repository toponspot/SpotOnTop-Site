import { cn } from '../../utils/cn';

/** Readable text colour on a banner colour (dark ink on light colours, white on dark ones). */
export function inkOn(hex = '#7B2FF7') {
  const channel = (i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5) > 0.35 ? '#1A1A1A' : '#FFFFFF';
}

/**
 * A real brand's banner, built from what it submitted in /banner-submit (name, pitch, colour, image, website).
 * Shown with the visible "Sponsored" label. Fills its parent.
 */
export function LiveBanner({ banner, className }) {
  const accent = banner.accent || '#7B2FF7';
  const ink = banner.image ? '#FFFFFF' : inkOn(accent);
  return (
    <div className={cn('relative flex h-full w-full flex-col justify-center overflow-hidden px-6 py-6 sm:px-12', className)} style={{ background: accent, color: ink }}>
      {banner.image && (
        <>
          <img src={banner.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/10" />
        </>
      )}
      <div className="relative">
        <p className="caps text-[11px] font-extrabold opacity-80">Sponsored</p>
        <h3 className="mt-2 text-3xl font-extrabold leading-tight tracking-[-0.03em] sm:text-5xl">{banner.brandName}</h3>
        <p className="mt-2 max-w-xl text-sm opacity-90 sm:text-lg">{banner.pitch}</p>
        {banner.website && (
          <a href={banner.website} target="_blank" rel="noopener noreferrer sponsored" className="mt-4 inline-block rounded-full px-4 py-2 text-xs font-extrabold" style={{ background: ink, color: banner.image ? '#111' : accent }}>
            Visit →
          </a>
        )}
      </div>
    </div>
  );
}
