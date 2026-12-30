import { Badge } from './Badge';

/**
 * "Sample data · demo". Shown next to every live widget while the API says mode = "demo".
 * A real API returns mode = "live" and the badge disappears, with no other change.
 * `data` is the API response that fed the widget.
 */
export function DemoBadge({ data, className, large = false }) {
    if (data?.mode !== 'demo') return null;
    return (
        <Badge tone="neutral" size={large ? 'md' : 'sm'} className={`normal-case tracking-normal !text-fg ${large ? '!text-[13px]' : ''} ${className ?? ''}`}>
            {data.badge || 'Sample data · demo'}
        </Badge>
    );
}

/** Filled "DEMO" tag on Home, so sample data is never mistaken for a real client. Same rule: shown only while mode = "demo". */
export function DemoTag({ data, large = false, className }) {
    if (data?.mode !== 'demo') return null;
    return <Badge tone="gold" size="md" className={`${large ? '!px-4 !py-1.5 !text-base' : ''} ${className ?? ''}`}>Demo</Badge>;
}
