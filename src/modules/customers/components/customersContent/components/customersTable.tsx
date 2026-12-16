import { ArrowRight, Mail, Phone } from 'lucide-react';
import Link from 'next/link';

import { ListPagination } from '@/components/listPagination';
import { ResponsiveTable } from '@/components/responsiveTable';
import type { CustomerPage } from '@/modules/customers/types/customer.types';
import { formatDate } from '@/shared/formatters/date.formatter';
import { formatBrazilianPhone } from '@/shared/formatters/phone.formatter';

interface CustomersTableProps {
  data: CustomerPage;
  page: number;
  onPreviousPage: () => void;
  onNextPage: () => void;
}

export function CustomersTable({ data, page, onPreviousPage, onNextPage }: CustomersTableProps) {
  return (
    <>
      <ResponsiveTable label="Clientes">
        <table className="w-full min-w-176 border-collapse">
          <caption className="sr-only">Clientes</caption>
          <thead>
            <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
              <th scope="col" className="px-3 py-3 text-left sm:px-4">
                Cliente
              </th>
              <th scope="col" className="px-3 py-3 text-center sm:px-4">
                Contato
              </th>
              <th scope="col" className="px-3 py-3 text-center sm:px-4">
                Status
              </th>
              <th scope="col" className="px-3 py-3 text-center sm:px-4">
                Criado em
              </th>
              <th scope="col" className="w-14 px-3 py-3 text-center sm:px-4">
                <span className="sr-only">Abrir</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {data.items.map((customer) => (
              <tr key={customer.id} className="transition-colors hover:bg-muted/30">
                <td className="px-3 py-3 align-middle sm:px-4">
                  <Link
                    href={`/customers/${customer.id}`}
                    className="font-medium wrap-break-word hover:text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {customer.name}
                  </Link>
                </td>

                <td className="px-3 py-3 text-center align-middle sm:px-4">
                  <div className="inline-block space-y-1 text-left text-sm">
                    {customer.email && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail aria-hidden="true" className="size-3.5" />
                        <span className="max-w-64 truncate">{customer.email}</span>
                      </div>
                    )}

                    {customer.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone aria-hidden="true" className="size-3.5" />
                        <span>{formatBrazilianPhone(customer.phone)}</span>
                      </div>
                    )}

                    {!customer.email && !customer.phone && <span className="text-muted-foreground">Sem contato</span>}
                  </div>
                </td>

                <td className="px-3 py-3 text-center align-middle sm:px-4">
                  {customer.archivedAt ? (
                    <span className="inline-flex rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                      Arquivado
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full bg-success-surface px-3 py-1 text-xs font-medium text-success">
                      Ativo
                    </span>
                  )}
                </td>

                <td className="px-3 py-3 text-center align-middle text-sm text-muted-foreground sm:px-4">
                  {formatDate(customer.createdAt)}
                </td>

                <td className="px-3 py-3 text-center align-middle sm:px-4">
                  <Link
                    href={`/customers/${customer.id}`}
                    aria-label={`Abrir ${customer.name}`}
                    className="inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResponsiveTable>

      <ListPagination page={page} hasMore={data.hasMore} onPrevious={onPreviousPage} onNext={onNextPage} />
    </>
  );
}
