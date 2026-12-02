import Link from 'next/link';

import { ListPagination } from '@/components/listPagination';
import { ResponsiveTable } from '@/components/responsiveTable';
import { formatBrlCurrency } from '@/shared/formatters/currency.formatter';
import { formatDateTime } from '@/shared/formatters/date.formatter';

import type { WorkOrderPage } from '../../../types/workOrder.types';
import { WorkOrderStatusBadge } from '../../workOrderStatusBadge';

interface WorkOrdersTableProps {
  data: WorkOrderPage;
  page: number;
  onPageChange: (page: number) => void;
}

export function WorkOrdersTable({ data, page, onPageChange }: WorkOrdersTableProps) {
  return (
    <>
      <ResponsiveTable label="Ordens de serviço">
        <table className="w-full min-w-212 border-collapse">
          <caption className="sr-only">Ordens de serviço</caption>
          <thead>
            <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
              <th scope="col" className="px-3 py-3 sm:px-4 text-left">Serviço</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Cliente</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Responsável</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Status</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-center">Agendamento</th>
              <th scope="col" className="px-3 py-3 sm:px-4 text-right">Valor</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {data.items.map((workOrder) => (
              <tr key={workOrder.id} className="transition-colors hover:bg-muted/30">
                <td className="px-3 py-3 sm:px-4 align-middle">
                  <Link
                    href={`/work-orders/${workOrder.id}`}
                    className="font-medium wrap-break-word hover:text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {workOrder.title}
                  </Link>
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle text-sm">{workOrder.customerName}</td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle text-sm text-muted-foreground">
                  {workOrder.assignedToName ?? 'Sem responsável'}
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle">
                  <WorkOrderStatusBadge status={workOrder.status} />
                </td>

                <td className="px-3 py-3 sm:px-4 text-center align-middle text-sm text-muted-foreground">
                  {formatDateTime(workOrder.scheduledStartAt, 'Ainda não agendado')}
                </td>

                <td className="px-3 py-3 sm:px-4 text-right align-middle font-medium tabular-nums whitespace-nowrap">
                  {formatBrlCurrency(workOrder.totalInCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResponsiveTable>

      <ListPagination
        page={page}
        hasMore={data.hasMore}
        onPrevious={() => onPageChange(Math.max(1, page - 1))}
        onNext={() => onPageChange(page + 1)}
      />
    </>
  );
}
