import { WalletCards } from 'lucide-react';
import Link from 'next/link';

import { ListPagination } from '@/components/listPagination';
import { ResponsiveTable } from '@/components/responsiveTable';
import { ReceivableStatusBadge } from '@/modules/receivables/components/receivableStatusBadge';
import { getReceivableKindLabel } from '@/modules/receivables/constants/receivable.constants';
import type { ReceivablePage } from '@/modules/receivables/types/receivable.types';
import { formatBrlCurrency } from '@/shared/formatters/currency.formatter';
import { formatDate } from '@/shared/formatters/date.formatter';

interface ReceivablesTableProps {
  data: ReceivablePage;
  page: number;
  refreshing: boolean;
  onPreviousPage: () => void;
  onNextPage: () => void;
}

export function ReceivablesTable({ data, page, refreshing, onPreviousPage, onNextPage }: ReceivablesTableProps) {
  if (data.items.length === 0) {
    return (
      <div className="border-b border-border py-10">
        <WalletCards aria-hidden="true" className="size-6 text-primary" />

        <h2 className="mt-4 font-heading text-lg font-semibold">Nenhum recebível por aqui</h2>

        <p className="mt-1 max-w-xl text-sm text-muted-foreground">
          Os recebíveis são gerados automaticamente conforme as condições de pagamento dos serviços.
        </p>

        <Link
          href="/work-orders"
          className="mt-5 inline-flex h-8 items-center justify-center rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
        >
          Ver ordens de serviço
        </Link>
      </div>
    );
  }

  return (
    <>
      <ResponsiveTable label="Recebíveis" refreshing={refreshing}>
        <table className="w-full min-w-212 border-collapse">
          <caption className="sr-only">Recebíveis</caption>
          <thead>
            <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
              <th scope="col" className="px-3 py-3 sm:px-4 text-left">Recebível</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Status</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Vencimento</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-right">Valor</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-right">Recebido</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-right">Saldo</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {data.items.map((receivable) => (
              <tr key={receivable.id} className="transition-colors hover:bg-muted/30">
                <td className="px-3 py-3 sm:px-4 align-middle">
                  <Link
                    href={`/receivables/${receivable.id}`}
                    className="font-medium wrap-break-word hover:text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {receivable.title}
                  </Link>

                  <p className="mt-1 text-xs font-medium text-primary">{getReceivableKindLabel(receivable.kind)}</p>

                  <p className="mt-1 text-sm text-muted-foreground">{receivable.customerName}</p>
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle">
                  <ReceivableStatusBadge status={receivable.status} overdue={receivable.overdue} />
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle text-sm text-muted-foreground">
                  {formatDate(receivable.dueAt)}
                </td>

                <td className="px-3 py-3 sm:px-4 text-right align-middle font-medium tabular-nums whitespace-nowrap">
                  {formatBrlCurrency(receivable.amountInCents)}
                </td>

                <td className="px-3 py-3 sm:px-4 text-right align-middle text-sm tabular-nums whitespace-nowrap">
                  {formatBrlCurrency(receivable.receivedInCents)}
                </td>

                <td className="px-3 py-3 sm:px-4 text-right align-middle font-semibold text-primary tabular-nums whitespace-nowrap">
                  {formatBrlCurrency(receivable.balanceInCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResponsiveTable>

      <ListPagination
        page={page}
        hasMore={data.hasMore}
        disabled={refreshing}
        onPrevious={onPreviousPage}
        onNext={onNextPage}
      />
    </>
  );
}
