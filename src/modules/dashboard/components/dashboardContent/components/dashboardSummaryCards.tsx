import type { DashboardData } from '@/modules/dashboard/types/dashboard.types';
import { formatBrlCurrency } from '@/shared/formatters/currency.formatter';

interface DashboardSummaryCardsProps {
  data: DashboardData;
}

export function DashboardSummaryCards({ data }: DashboardSummaryCardsProps) {
  return (
    <section
      aria-label="Indicadores principais"
      className="mt-6 grid rounded-xl border border-border bg-card sm:grid-cols-3"
    >
      <div className="min-w-0 p-4 sm:p-5">
        <p className="text-sm text-muted-foreground">Recebido no mês</p>

        <p className="mt-2 text-xl font-semibold tracking-tight wrap-break-word text-primary tabular-nums lg:text-2xl">
          {formatBrlCurrency(data.financial.periodReceipts.amountInCents)}
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          {data.financial.periodReceipts.count}{' '}
          {data.financial.periodReceipts.count === 1 ? 'pagamento registrado' : 'pagamentos registrados'}
        </p>
      </div>

      <div className="min-w-0 border-t border-border p-4 sm:border-t-0 sm:border-l sm:p-5">
        <p className="text-sm text-muted-foreground">A receber</p>

        <p className="mt-2 text-xl font-semibold tracking-tight wrap-break-word text-primary tabular-nums lg:text-2xl">
          {formatBrlCurrency(data.financial.currentReceivables.pendingAmountInCents)}
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          {data.financial.currentReceivables.pendingCount}{' '}
          {data.financial.currentReceivables.pendingCount === 1 ? 'cobrança pendente' : 'cobranças pendentes'}
        </p>
      </div>

      <div className="min-w-0 border-t border-border p-4 sm:border-t-0 sm:border-l sm:p-5">
        <p className="text-sm text-muted-foreground">Serviços em andamento</p>

        <p className="mt-2 text-xl font-semibold tracking-tight text-primary tabular-nums lg:text-2xl">
          {data.summary.workOrders.inProgress}
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          {data.summary.workOrders.scheduled}{' '}
          {data.summary.workOrders.scheduled === 1 ? 'serviço agendado' : 'serviços agendados'}
        </p>
      </div>
    </section>
  );
}
