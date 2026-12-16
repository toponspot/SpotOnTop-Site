import { useMemo } from 'react';
import { Download } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { FOUNDING_LOCK_TEXT, quoteLines } from '../../utils/quote';
import { Button } from '../ui/Button';
import { CopyButton } from '../ui/CopyButton';
import { Modal } from '../ui/Modal';

function buildSummary({ reference, brandName, breakdown, formatPrice, founding, lockMonths }) {
  const lines = [
    `Spot On Top quote ${reference}`,
    `Brand: ${brandName}`,
    `Placement: ${breakdown.slot.name}`,
    `Duration: ${breakdown.duration.label} (${breakdown.duration.note})`,
    `Audience: ${breakdown.audience.label} (x${breakdown.audience.multiplier} reach)`,
    '',
    ...quoteLines(breakdown).map((line) => `${line.label}${line.amount === null ? '' : `: ${line.amount < 0 ? '-' : ''}${formatPrice(Math.abs(line.amount))}`}`),
    `Estimated total: ${formatPrice(breakdown.total)}`,
    ...(founding ? ['', FOUNDING_LOCK_TEXT(lockMonths)] : []),
    '',
    'Quote request only. Nothing is reserved or charged until we confirm in writing.',
  ];
  return lines.join('\n');
}

export function QuoteRequestModal({ open, onClose, reference, brandName, breakdown, founding }) {
  const { formatPrice, lockMonths } = useSettings();
  const summary = useMemo(
    () => (open ? buildSummary({ reference, brandName, breakdown, formatPrice, founding, lockMonths }) : ''),
    [open, reference, brandName, breakdown, formatPrice, founding, lockMonths],
  );

  const download = () => {
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reference}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  // The same lines the visitor saw on the estimate, and that the email and PDF will show.
  const rows = quoteLines(breakdown).map((line) => [line.label, line.amount]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Thank you"
      description={`Your request ${reference} is with our team. We reply within 24 hours. Nothing is reserved or charged until we confirm in writing. A copy with a PDF is on its way to your email.`}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CopyButton text={summary} label="Copy summary" className="h-10 justify-center px-3.5" />
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="outline" onClick={download}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download summary
            </Button>
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      }
    >
      <div className="rounded-lg border border-line bg-ink-900 p-4">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <dt className="text-fg-muted">Placement</dt>
          <dd className="text-right font-semibold">{breakdown.slot.name}</dd>
          <dt className="text-fg-muted">Duration</dt>
          <dd className="text-right font-semibold">{breakdown.duration.label}</dd>
          <dt className="text-fg-muted">Audience</dt>
          <dd className="text-right font-semibold">{breakdown.audience.label}</dd>
        </dl>
      </div>
      <dl className="mt-4 divide-y divide-line text-sm">
        {rows.map(([label, amount]) => (
          <div key={label} className="flex items-center justify-between py-2.5">
            <dt className="text-fg-muted">{label}</dt>
            <dd className="font-semibold tabular-nums">{amount === null ? '' : `${amount < 0 ? '− ' : ''}${formatPrice(Math.abs(amount))}`}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between pt-3">
          <dt className="font-semibold">Estimated total</dt>
          <dd className="font-sans text-2xl font-extrabold tabular-nums text-accent">{formatPrice(breakdown.total)}</dd>
        </div>
      </dl>
      {founding && (
        <p className="mt-4 rounded-lg border border-gold/70 px-3 py-2 text-xs font-bold leading-snug text-accent">
          {FOUNDING_LOCK_TEXT(lockMonths)}
        </p>
      )}
    </Modal>
  );
}
