import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { ListPagination } from '@/components/listPagination';
import { ResponsiveTable } from '@/components/responsiveTable';
import { getServiceUnitLabel } from '@/modules/serviceCatalog/constants/catalogService.constants';
import type { CatalogServicePage } from '@/modules/serviceCatalog/types/catalogService.types';
import { formatBrlCurrency } from '@/shared/formatters/currency.formatter';
import { formatDate } from '@/shared/formatters/date.formatter';
import { formatDurationMinutes } from '@/shared/formatters/duration.formatter';

interface CatalogServicesTableProps {
  data: CatalogServicePage;
  page: number;
  onPreviousPage: () => void;
  onNextPage: () => void;
}

export function CatalogServicesTable({ data, page, onPreviousPage, onNextPage }: CatalogServicesTableProps) {
  return (
    <>
      <ResponsiveTable label="Serviços">
        <table className="w-full min-w-212 border-collapse">
          <caption className="sr-only">Serviços</caption>
          <thead>
            <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
              <th scope="col" className="px-3 py-3 sm:px-4 text-left">Serviço</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Unidade</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-right">Valor padrão</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Duração estimada</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Status</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Atualizado em</th>
              <th scope="col" className="w-14 px-3 py-3 sm:px-4 text-center">
                <span className="sr-only">Abrir</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {data.items.map((service) => (
              <tr key={service.id} className="transition-colors hover:bg-muted/30">
                <td className="px-3 py-3 sm:px-4 align-middle">
                  <Link
                    href={`/services-catalog/${service.id}`}
                    className="font-medium wrap-break-word hover:text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {service.name}
                  </Link>

                  {service.description && (
                    <p className="mt-1 max-w-md truncate text-sm text-muted-foreground">{service.description}</p>
                  )}
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle text-sm text-muted-foreground">
                  {getServiceUnitLabel(service.unit)}
                </td>

                <td className="px-3 py-3 sm:px-4 text-right align-middle font-medium tabular-nums whitespace-nowrap">
                  {formatBrlCurrency(service.amountInCents)}
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle text-sm text-muted-foreground">
                  {formatDurationMinutes(service.estimatedDurationMinutes)}
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle">
                  {service.archivedAt ? (
                    <span className="inline-flex rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                      Arquivado
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full bg-success-surface px-3 py-1 text-xs font-medium text-success">
                      Ativo
                    </span>
                  )}
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle text-sm text-muted-foreground">
                  {formatDate(service.updatedAt)}
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle">
                  <Link
                    href={`/services-catalog/${service.id}`}
                    aria-label={`Abrir ${service.name}`}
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
