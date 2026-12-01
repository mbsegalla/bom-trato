import { getServiceUnitLabel } from '@/modules/serviceCatalog/constants/catalogService.constants';
import { formatBrlCurrency } from '@/shared/formatters/currency.formatter';
import { formatQuantity } from '@/shared/formatters/quantity.formatter';

import { calculateMaterialCosts } from '../../../helpers/workOrderMaterialCosts.helper';
import type { WorkOrder } from '../../../types/workOrder.types';

export function WorkOrderItemsSection({ workOrder }: { workOrder: WorkOrder }) {
  const costs = calculateMaterialCosts(workOrder.items);
  const margin =
    costs.margin === null
      ? '—'
      : new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 2 }).format(costs.margin);

  return (
    <section>
      <div className="border-b border-border pb-4">
        <h2 className="font-heading text-xl font-semibold">Serviços e materiais</h2>
        <p className="mt-1 text-sm text-muted-foreground">Itens originados do orçamento aprovado.</p>
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-card p-4">
        <h3 className="font-medium">Custos e margem dos materiais</h3>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <dt className="text-sm text-muted-foreground">Venda dos itens com custo</dt>
            <dd className="mt-1 font-semibold">{formatBrlCurrency(costs.revenueInCents)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Custo registrado</dt>
            <dd className="mt-1 font-semibold">{formatBrlCurrency(costs.costInCents)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Resultado parcial</dt>
            <dd className="mt-1 font-semibold">
              {costs.knownCount === 0 ? '—' : formatBrlCurrency(costs.contributionInCents)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Margem dos itens com custo</dt>
            <dd className="mt-1 font-semibold">{margin}</dd>
          </div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          {costs.knownCount} de {workOrder.items.length} itens com custo informado. Resultado antes de descontos, mão de
          obra, impostos e outras despesas. Não representa o lucro total da ordem de serviço.
        </p>
      </div>

      <div className="divide-y divide-border">
        {[...workOrder.items]
          .sort((left, right) => left.position - right.position)
          .map((item) => (
            <div key={item.id} className="py-5">
              <div className="flex items-start justify-between gap-6">
                <div className="min-w-0">
                  <p className="font-medium">{item.name}</p>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatQuantity(item.quantityInThousandths)} {getServiceUnitLabel(item.unit)} ·{' '}
                    {formatBrlCurrency(item.unitAmountInCents)} por unidade
                  </p>

                  {item.unitCostInCents !== undefined && item.unitCostInCents !== null && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Custo unitário: {formatBrlCurrency(item.unitCostInCents)}
                    </p>
                  )}

                  {item.description && (
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                  )}
                </div>

                <p className="shrink-0 font-semibold">{formatBrlCurrency(item.totalInCents)}</p>
              </div>
            </div>
          ))}
      </div>
    </section>
  );
}
