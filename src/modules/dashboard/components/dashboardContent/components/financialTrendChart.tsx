'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { DashboardFinancialTrend } from '@/modules/dashboard/types/dashboard.types';
import { formatBrlCurrency, formatCompactBrlCurrency } from '@/shared/formatters/currency.formatter';

interface FinancialTrendChartProps {
  trend: DashboardFinancialTrend;
}

interface ChartItem {
  label: string;
  amountInCents: number;
  count: number;
}

const monthFormatter = new Intl.DateTimeFormat('pt-BR', {
  month: 'short',
});

function formatPeriodLabel(periodStart: Date): string {
  const month = monthFormatter.format(periodStart).replace('.', '');

  const year = String(periodStart.getFullYear()).slice(-2);

  return `${month}/${year}`;
}

export function FinancialTrendChart({ trend }: FinancialTrendChartProps) {
  const data: ChartItem[] = trend.items.map((item) => ({
    label: formatPeriodLabel(item.periodStart),
    amountInCents: item.amountInCents,
    count: item.count,
  }));

  const totalInCents = data.reduce((total, item) => total + item.amountInCents, 0);

  const hasReceipts = data.some((item) => item.amountInCents > 0);

  return (
    <section
      aria-labelledby="dashboard-financial-title"
      className="mt-6 min-w-0 rounded-xl border border-border bg-card p-4 sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="dashboard-financial-title" className="font-heading text-lg font-semibold">
            Recebimentos nos últimos 6 meses
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">Evolução dos pagamentos recebidos e não estornados.</p>
        </div>

        <div className="sm:text-right">
          <p className="text-xs text-muted-foreground">Total no período</p>

          <p className="mt-1 text-lg font-semibold tabular-nums text-primary">{formatBrlCurrency(totalInCents)}</p>
        </div>
      </div>

      {hasReceipts ? (
        <div
          role="img"
          aria-label="Gráfico de recebimentos dos últimos 6 meses"
          className="mt-6 h-56 w-full min-w-0 sm:h-72"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{
                top: 8,
                right: 8,
                bottom: 0,
                left: 8,
              }}
            >
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />

              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: 'var(--muted-foreground)',
                  fontSize: 11,
                }}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                width={64}
                tick={{
                  fill: 'var(--muted-foreground)',
                  fontSize: 12,
                }}
                tickFormatter={(value: number) => formatCompactBrlCurrency(value)}
              />

              <Tooltip
                cursor={{
                  fill: 'var(--muted)',
                  opacity: 0.45,
                }}
                formatter={(value) => [formatBrlCurrency(Number(value)), 'Recebido']}
                contentStyle={{
                  borderRadius: '0.625rem',
                  border: '1px solid var(--border)',
                  background: 'var(--popover)',
                  color: 'var(--popover-foreground)',
                }}
                labelStyle={{
                  color: 'var(--popover-foreground)',
                  fontWeight: 600,
                }}
              />

              <Bar dataKey="amountInCents" fill="var(--primary)" maxBarSize={56} radius={[6, 6, 2, 2]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="mt-4 flex min-h-36 items-center justify-center px-4 text-center">
          <div>
            <p className="text-sm font-medium">Ainda não há recebimentos neste período</p>

            <p className="mt-1 text-sm text-muted-foreground">
              Os pagamentos registrados aparecerão aqui conforme o histórico for crescendo.
            </p>
          </div>
        </div>
      )}

      {hasReceipts && (
        <details className="mt-4 border-t border-border pt-3">
          <summary className="cursor-pointer rounded-sm py-2 text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Ver valores por mês
          </summary>

          <dl className="divide-y divide-border text-sm">
            {data.map((item) => (
              <div key={item.label} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <dt className="text-muted-foreground">{item.label}</dt>

                <dd className="font-medium tabular-nums">{formatBrlCurrency(item.amountInCents)}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </section>
  );
}
