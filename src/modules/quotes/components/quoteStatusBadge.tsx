import { cn } from '@/lib/utils';

import { getQuoteStatusLabel, isQuoteExpired } from '../constants/quote.constants';
import type { QuoteStatus } from '../types/quote.types';

interface QuoteStatusBadgeProps {
  status: QuoteStatus;
  validUntil?: Date | null;
  changeRequested?: boolean;
}

export function QuoteStatusBadge({ status, validUntil = null, changeRequested = false }: QuoteStatusBadgeProps) {
  if (status === 'SENT' && changeRequested) {
    return (
      <span className="inline-flex rounded-full bg-info-surface px-3 py-1 text-xs font-medium text-info">
        Alteração solicitada
      </span>
    );
  }

  const expired = isQuoteExpired(status, validUntil);

  return (
    <span
      className={cn(
        'inline-flex rounded-full px-3 py-1 text-xs font-medium',
        status === 'DRAFT' && 'bg-muted text-muted-foreground',
        status === 'SENT' && !expired && 'bg-brand-muted text-primary',
        status === 'APPROVED' && 'bg-success-surface text-success',
        expired && 'bg-warning-surface text-warning',
        (status === 'DECLINED' || status === 'CANCELED') && 'bg-destructive/10 text-destructive',
      )}
    >
      {getQuoteStatusLabel(status, validUntil)}
    </span>
  );
}
