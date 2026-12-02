import type { ScheduleData } from '../../../types/schedule.types';

export function ScheduleSummary({ data }: { data: ScheduleData }) {
  const metrics = [
    { label: 'No período', value: data.items.length, color: '' },
    {
      label: 'Agendados',
      value: data.items.filter((item) => item.status === 'SCHEDULED').length,
      color: 'text-primary',
    },
    {
      label: 'Em andamento',
      value: data.items.filter((item) => item.status === 'IN_PROGRESS').length,
      color: 'text-success',
    },
    { label: 'Atrasados', value: data.items.filter((item) => item.late).length, color: 'text-warning' },
  ];

  return (
    <section aria-label="Resumo da agenda" className="overflow-hidden rounded-xl border border-border bg-border">
      <dl className="grid grid-cols-2 gap-px xl:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="min-w-0 bg-card p-4 sm:p-5">
            <dt className="text-sm text-muted-foreground">{metric.label}</dt>

            <dd className={`mt-2 text-xl font-semibold tabular-nums sm:text-2xl ${metric.color}`}>
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
