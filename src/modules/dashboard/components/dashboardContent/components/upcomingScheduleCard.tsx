import { ArrowRight, CalendarDays, CircleCheck } from 'lucide-react';
import Link from 'next/link';

import type { DashboardData } from '@/modules/dashboard/types/dashboard.types';
import { formatShortDate, formatTime } from '@/shared/formatters/date.formatter';

interface UpcomingScheduleCardProps {
  items: DashboardData['upcoming']['items'];
}

export function UpcomingScheduleCard({ items }: UpcomingScheduleCardProps) {
  return (
    <section
      aria-labelledby="dashboard-schedule-title"
      className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <CalendarDays aria-hidden="true" className="size-5 shrink-0 text-primary" />
          <h2 id="dashboard-schedule-title" className="font-heading text-lg font-semibold">
            Próximos agendamentos
          </h2>
        </div>

        <Link
          href="/schedule"
          className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          Ver todos
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="py-8 text-center">
          <CircleCheck aria-hidden="true" className="mx-auto size-6 text-success" />
          <p className="mt-3 text-sm text-muted-foreground">Nenhum serviço agendado para os próximos passos.</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {items.map((workOrder) => (
            <Link
              key={workOrder.id}
              href={`/work-orders/${workOrder.id}`}
              className="grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-3 rounded-sm py-4 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:grid-cols-[5rem_minmax(0,1fr)_auto]"
            >
              <div>
                <p className="font-semibold">{formatTime(workOrder.scheduledStartAt)}</p>
                <p className="text-xs text-muted-foreground">{formatShortDate(workOrder.scheduledStartAt)}</p>
              </div>

              <div className="min-w-0">
                <p className="font-medium wrap-break-word">{workOrder.title}</p>

                <p className="mt-1 text-sm wrap-break-word text-muted-foreground">
                  {workOrder.customerName}
                  {workOrder.assignedTo ? ` · ${workOrder.assignedTo.name}` : ''}
                </p>
              </div>

              <ArrowRight aria-hidden="true" className="size-4 text-muted-foreground" />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
