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
              <th scope="col" className="px-3 py-3 text-left sm:px-4">
                Orçamento
              </th>
              <th scope="col" className="px-3 py-3 text-center sm:px-4">
                Cliente
              </th>
              <th scope="col" className="px-3 py-3 text-center sm:px-4">
                Status
              </th>
              <th scope="col" className="px-3 py-3 text-center sm:px-4">
                Validade
              </th>
              <th scope="col" className="px-3 py-3 text-right sm:px-4">
                Valor
              </th>
              <th scope="col" className="px-3 py-3 text-center sm:px-4">
                Atualizado
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {data.items.map((quote) => (
              <tr key={quote.id} className="transition-colors hover:bg-muted/30">
                <td className="px-3 py-3 align-middle sm:px-4">
                  <Link
                    href={`/quotes/${quote.id}`}
                    className="font-medium wrap-break-word hover:text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {quote.title}
                  </Link>
                </td>

                <td className="px-3 py-3 text-center align-middle text-sm sm:px-4">{quote.customerName}</td>

                <td className="px-3 py-3 text-center align-middle sm:px-4">
                  <QuoteStatusBadge
                    status={quote.status}
                    validUntil={quote.validUntil}
                    changeRequested={quote.changeRequested}
                  />
                </td>

                <td className="px-3 py-3 text-center align-middle text-sm text-muted-foreground sm:px-4">
                  {formatDate(quote.validUntil)}
                </td>

                <td className="px-3 py-3 text-right align-middle font-medium whitespace-nowrap tabular-nums sm:px-4">
                  {formatBrlCurrency(quote.totalInCents)}
                </td>

                <td className="px-3 py-3 text-center align-middle text-sm text-muted-foreground sm:px-4">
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
