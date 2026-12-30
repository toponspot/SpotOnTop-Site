/*
  The six "Coming soon" icons from the developer pack (06_Website_Theme_and_Icons), one drawing for both themes:
  the line takes the text colour (navy, white in the dark theme) and the detail is brand red. At 48px the line is 2px.
  pathLength="1" lets the countdown sketch each line in as the card scrolls up; filled shapes fade in instead.
*/
const LINE = { fill: 'none', stroke: 'currentColor', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round', pathLength: 1 };
const RED = { fill: 'none', className: 'stroke-brand', strokeWidth: 5, strokeLinecap: 'round', pathLength: 1 };
const FILLED = { className: 'fill-brand', 'data-fade': true };

export const FACILITY_ICONS = {
  coupons: (
    <>
      <path {...LINE} d="M12 34h96v18a8 8 0 0 0 0 16v18H12V68a8 8 0 0 0 0-16z" />
      <path {...LINE} d="M80 42v8" /><path {...LINE} d="M80 58v6" /><path {...LINE} d="M80 72v6" />
      <circle {...RED} cx="36" cy="52" r="6" /><circle {...RED} cx="54" cy="70" r="6" /><path {...RED} d="M58 46 32 76" />
    </>
  ),
  shops: (
    <>
      <path {...LINE} d="M14 46 22 20h76l8 26" />
      <path {...LINE} d="M14 46q9.2 14 18.4 0q9.2 14 18.4 0q9.2 14 18.4 0q9.2 14 18.4 0q9.2 14 18.4 0" />
      <path {...LINE} d="M20 60v44h80V60" />
      <rect {...RED} x="48" y="74" width="24" height="30" rx="3" />
    </>
  ),
  news: (
    <>
      <rect {...LINE} x="16" y="18" width="88" height="84" rx="9" />
      <rect {...FILLED} x="28" y="30" width="38" height="24" rx="3" />
      <path {...LINE} d="M76 34h16" /><path {...LINE} d="M76 46h16" /><path {...LINE} d="M28 68h64" /><path {...LINE} d="M28 80h64" /><path {...LINE} d="M28 92h40" />
    </>
  ),
  creators: (
    <>
      <circle {...LINE} cx="54" cy="46" r="17" />
      <path {...LINE} d="M22 104c0-22 14-34 32-34s32 12 32 34" />
      <path {...FILLED} d="M92 40 81 29a7 7 0 0 1 11-9 7 7 0 0 1 11 9z" />
    </>
  ),
  community: (
    <>
      <path {...LINE} transform="translate(-2 0)" d="M16 24h56a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10H40l-14 12V66h-10a10 10 0 0 1-10-10V34a10 10 0 0 1 10-10z" />
      <path {...FILLED} d="M52 52h42a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10h-4v12L76 94H52a10 10 0 0 1-10-10V62a10 10 0 0 1 10-10z" />
      <g className="fill-on-brand" data-fade><circle cx="60" cy="73" r="4" /><circle cx="73" cy="73" r="4" /><circle cx="86" cy="73" r="4" /></g>
    </>
  ),
  app: (
    <>
      <rect {...LINE} x="34" y="10" width="52" height="100" rx="11" />
      <path {...LINE} d="M52 18h16" />
      <rect {...FILLED} x="45" y="70" width="9" height="22" rx="2" /><rect {...FILLED} x="58" y="60" width="9" height="32" rx="2" /><rect {...FILLED} x="71" y="48" width="9" height="44" rx="2" />
      <circle className="fill-sun" data-fade cx="75.5" cy="38" r="5" />
    </>
  ),
};

export function FacilityIcon({ name, className }) {
  return <svg viewBox="0 0 120 120" aria-hidden="true" className={className}>{FACILITY_ICONS[name]}</svg>;
}
