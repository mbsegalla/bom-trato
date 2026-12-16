import { Clock3 } from 'lucide-react';
import Link from 'next/link';

import type { DashboardData } from '@/modules/dashboard/types/dashboard.types';
import { formatBrlCurrency } from '@/shared/formatters/currency.formatter';
import { formatTime } from '@/shared/formatters/date.formatter';

interface OperationalSummaryProps {
  data: DashboardData;
}

export function OperationalSummary({ data }: OperationalSummaryProps) {
  return (
    <section aria-labelledby="dashboard-operational-title" className="mt-6">
      <h2 id="dashboard-operational-title" className="font-heading text-lg font-semibold">
        Resumo operacional
      </h2>

      <div className="mt-4 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
        <div className="min-w-0 bg-card p-4">
          <p className="text-sm text-muted-foreground">Orçamentos em rascunho</p>
          <p className="mt-2 text-xl font-semibold tabular-nums">{data.summary.quotes.draft}</p>
        </div>

        <div className="min-w-0 bg-card p-4">
          <p className="text-sm text-muted-foreground">Aguardando resposta</p>
          <p className="mt-2 text-xl font-semibold tabular-nums">{data.summary.quotes.awaitingApproval}</p>
        </div>

        <div className="min-w-0 bg-card p-4">
          <p className="text-sm text-muted-foreground">Ordens abertas</p>
          <p className="mt-2 text-xl font-semibold tabular-nums">{data.summary.workOrders.open}</p>
        </div>

        <div className="min-w-0 bg-card p-4">
          <p className="text-sm text-muted-foreground">Valor em atraso</p>
          <p className="mt-2 text-xl font-semibold text-warning tabular-nums">
            {formatBrlCurrency(data.financial.currentReceivables.overdueAmountInCents)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <Link
          href="/work-orders"
          className="inline-flex min-h-11 items-center font-medium text-primary hover:underline"
        >
          Ver ordens de serviço
        </Link>

        <span className="flex items-center gap-2">
          <Clock3 aria-hidden="true" className="size-3.5" />
          Atualizado às {formatTime(data.summary.generatedAt)}
        </span>
      </div>
    </section>
  );
}
