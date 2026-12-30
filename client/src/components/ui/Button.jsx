import { forwardRef } from 'react';
import { cn } from '../../utils/cn';

/*
  Buttons: 12px corners, caps, .14em tracking. Main = red with white text; second = navy outline (white in the dark theme).
  Only transform-free colour transitions, so nothing shifts on hover.
*/
const VARIANTS = {
  primary:
    'bg-brand text-on-brand hover:bg-brand-press active:bg-brand-press',
  outline: 'border-[1.5px] border-fg bg-transparent text-fg hover:bg-ink-750',
  // White button, used on the red band.
  light: 'bg-on-brand text-brand hover:bg-on-brand/90',
  ghost: 'text-fg-muted hover:bg-ink-750/60 hover:text-fg',
  subtle: 'border border-line bg-ink-800 text-fg hover:border-line-strong',
};

const SIZES = {
  xs: 'h-8 px-3 text-[11px]',
  sm: 'h-10 px-4 text-[11px]',
  md: 'h-12 px-5 text-[12px]',
  lg: 'h-[52px] px-6 text-[12.5px]',
  icon: 'h-11 w-11',
};

export const Button = forwardRef(function Button(
  { as: Component = 'button', variant = 'primary', size = 'md', className, type, children, ...props },
  ref,
) {
  return (
    <Component
      ref={ref}
      type={Component === 'button' ? type ?? 'button' : undefined}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg font-extrabold uppercase tracking-caps transition-[background-color,border-color,color,filter] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-45',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
});
