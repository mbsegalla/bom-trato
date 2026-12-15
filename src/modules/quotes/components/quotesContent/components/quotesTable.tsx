import Link from 'next/link';

import { ListPagination } from '@/components/listPagination';
import { ResponsiveTable } from '@/components/responsiveTable';
import { QuoteStatusBadge } from '@/modules/quotes/components/quoteStatusBadge';
import type { QuotePage } from '@/modules/quotes/types/quote.types';
import { formatBrlCurrency } from '@/shared/formatters/currency.formatter';
import { formatDate } from '@/shared/formatters/date.formatter';

interface QuotesTableProps {
  data: QuotePage;
  page: number;
  onPrevious: () => void;
  onNext: () => void;
}

export function QuotesTable({ data, page, onPrevious, onNext }: QuotesTableProps) {
  return (
    <>
      <ResponsiveTable label="Orçamentos">
        <table className="w-full min-w-200 border-collapse">
          <caption className="sr-only">Orçamentos</caption>
          <thead>
            <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
              <th scope="col" className="px-3 py-3 sm:px-4 text-left">Orçamento</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Cliente</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Status</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Validade</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-right">Valor</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Atualizado</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {data.items.map((quote) => (
              <tr key={quote.id} className="transition-colors hover:bg-muted/30">
                <td className="px-3 py-3 sm:px-4 align-middle">
                  <Link href={`/quotes/${quote.id}`} className="font-medium wrap-break-word hover:text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                    {quote.title}
                  </Link>
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle text-sm">{quote.customerName}</td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle">
                  <QuoteStatusBadge
                    status={quote.status}
                    validUntil={quote.validUntil}
                    changeRequested={quote.changeRequested}
                  />
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle text-sm text-muted-foreground">
                  {formatDate(quote.validUntil)}
                </td>

                <td className="px-3 py-3 sm:px-4 text-right align-middle font-medium tabular-nums whitespace-nowrap">
                  {formatBrlCurrency(quote.totalInCents)}
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle text-sm text-muted-foreground">
                  {formatDate(quote.updatedAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResponsiveTable>

      <ListPagination page={page} hasMore={data.hasMore} onPrevious={onPrevious} onNext={onNext} />
    </>
  );
}
