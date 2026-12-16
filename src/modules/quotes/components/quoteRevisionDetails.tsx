import { getServiceUnitLabel } from '@/modules/serviceCatalog/constants/catalogService.constants';
import { formatBrlCurrency } from '@/shared/formatters/currency.formatter';
import { formatDateTime } from '@/shared/formatters/date.formatter';
import { formatQuantity } from '@/shared/formatters/quantity.formatter';

import { getQuotePaymentConditionLabel } from '../constants/quote.constants';
import type { QuoteStatusHistory } from '../types/quote.types';

type PreviousProposal = NonNullable<QuoteStatusHistory['previousProposal']>;

export function QuoteRevisionDetails({ proposal }: { proposal: PreviousProposal }) {
  return (
    <details className="mt-2 rounded-xl border border-border px-4 text-sm">
      <summary className="cursor-pointer py-3 font-medium wrap-break-word">
        Ver proposta da versão {proposal.version} · {formatBrlCurrency(proposal.totalInCents)}
      </summary>

      <div className="space-y-3 border-t border-border py-4 wrap-break-word">
        <p className="font-semibold">{proposal.title}</p>
        <div>
          <p className="text-xs text-muted-foreground">
            Alteração solicitada em {formatDateTime(proposal.requestedAt)}
          </p>
          <p className="mt-1 whitespace-pre-wrap">{proposal.message}</p>
        </div>

        <ul className="divide-y divide-border border-y border-border">
          {proposal.items.map((item, index) => (
            <li key={index} className="flex flex-wrap items-start justify-between gap-2 py-3">
              <div className="min-w-0">
                <p className="font-medium">{item.name}</p>
                {item.description && <p className="whitespace-pre-wrap text-muted-foreground">{item.description}</p>}
                <p className="text-muted-foreground">
                  {formatQuantity(item.quantityInThousandths)} {getServiceUnitLabel(item.unit)} ×{' '}
                  {formatBrlCurrency(item.unitAmountInCents)}
                </p>
              </div>
              <span className="font-medium tabular-nums">{formatBrlCurrency(item.totalInCents)}</span>
            </li>
          ))}
        </ul>

        <dl className="space-y-2">
          <div className="flex flex-wrap justify-between gap-2">
            <dt>Subtotal</dt>
            <dd>{formatBrlCurrency(proposal.subtotalInCents)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt>Desconto</dt>
            <dd>{formatBrlCurrency(proposal.discountInCents)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2 font-semibold">
            <dt>Total anterior</dt>
            <dd>{formatBrlCurrency(proposal.totalInCents)}</dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt>Pagamento</dt>
            <dd>
              {getQuotePaymentConditionLabel(proposal.paymentCondition)}
              {proposal.downPaymentPercentage !== null && ` (entrada de ${proposal.downPaymentPercentage}%)`}
            </dd>
          </div>
          <div className="flex flex-wrap justify-between gap-2">
            <dt>Validade</dt>
            <dd>{proposal.validUntil ? formatDateTime(proposal.validUntil) : 'Sem validade definida'}</dd>
          </div>
        </dl>

        {proposal.notes && <p className="whitespace-pre-wrap text-muted-foreground">{proposal.notes}</p>}
      </div>
    </details>
  );
}
