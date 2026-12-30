import { SHOW_EMPTY_SLOTS } from '../../content/pageContent';
import { fillInfo, fillText } from '../../content/fill';
import { cn } from '../../utils/cn';

/**
 * A grey dashed box with a red label: "content or file supplied later" (spec section 5, rule 2). Shows what is needed and who supplies it.
 * Never invents content.
 */
export function Placeholder({ id, label, note, className, children, compact = false }) {
  const info = id ? fillInfo(id) : null;
  if (!SHOW_EMPTY_SLOTS) return null;
  return (
    <div
      className={cn(
        'sot-slot flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-line text-center',
        compact ? 'px-3 py-3' : 'px-5 py-6',
        className,
      )}
    >
      <p className="caps text-[11px] font-extrabold text-accent">{label ?? info?.label}</p>
      <p className="mt-1 text-xs text-fg-muted">
        {note ?? (info ? `${info.id} · to be supplied${info.owner ? ` by ${info.owner}` : ''}${info.limit ? ` · ${info.limit}` : ''}` : 'to be supplied')}
      </p>
      {children}
    </div>
  );
}

/** Text from the content fill list: final, else draft, else a placeholder box. `as` = the tag for the text. */
export function Fill({ id, as: Tag = 'p', className, placeholderClassName, render }) {
  const value = fillText(id);
  if (!value || (Array.isArray(value) && !value.length)) return <Placeholder id={id} className={placeholderClassName} />;
  if (render) return render(value);
  return <Tag className={className}>{value}</Tag>;
}
