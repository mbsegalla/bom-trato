'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { ListPagination } from '@/components/listPagination';
import { RequestErrorState } from '@/components/requestErrorState';
import { ResponsiveTable } from '@/components/responsiveTable';
import { Button } from '@/components/ui/button';
import { useApp } from '@/modules/app/components/appProvider';
import { SessionError } from '@/modules/auth/services/session.service';
import { formatQuantity } from '@/shared/formatters/quantity.formatter';
import { getRequestErrorMessage } from '@/shared/http/requestError';

import { getProductUnitLabel } from '../../constants/catalogProduct.constants';
import {
  formatContributionMargin,
  formatInventoryCents,
  getInventoryOverviewStatus,
} from '../../helpers/inventoryOverview.helper';
import type { InventoryOverview, InventoryOverviewFilter } from '../../schemas/inventoryOverview.schema';
import { getInventoryOverview } from '../../services/inventoryOverview.service';

const filters: { value: InventoryOverviewFilter; label: string }[] = [
  { value: 'ALL', label: 'Todos' },
  { value: 'REPLENISH', label: 'Reposição necessária' },
  { value: 'UNTRACKED', label: 'Sem controle' },
  { value: 'ARCHIVED', label: 'Arquivados com controle' },
];

export function InventoryOverviewContent() {
  const { activeOrganization } = useApp();

  return <OrganizationInventoryOverview key={activeOrganization.id} organizationId={activeOrganization.id} />;
}

function OrganizationInventoryOverview({ organizationId }: { organizationId: string }) {
  const router = useRouter();
  const [filter, setFilter] = useState<InventoryOverviewFilter>('ALL');
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<{ key: string; data: InventoryOverview } | null>(null);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const requestKey = `${organizationId}:${page}:${filter}:${revision}`;

  useEffect(() => {
    let active = true;

    void getInventoryOverview(organizationId, page, filter)
      .then((data) => {
        if (!active) return;

        setState({ key: requestKey, data });
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!active) return;

        if (cause instanceof SessionError && cause.status === 401) {
          router.replace('/login');
          return;
        }

        setError({
          key: requestKey,
          message: getRequestErrorMessage(cause, 'Não foi possível carregar o estoque.'),
        });
      });

    return () => {
      active = false;
    };
  }, [organizationId, page, filter, revision, requestKey, router]);

  const data = state?.key === requestKey ? state.data : null;
  const message = error?.key === requestKey ? error.message : null;

  return (
    <div className="mx-auto max-w-7xl">
      <Link
        href="/products-catalog"
        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Voltar para o catálogo
      </Link>
      <h1 className="mt-5 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">Visão de estoque</h1>
      <p className="mt-2 text-muted-foreground">Acompanhe saldos, reposição e resultado parcial dos materiais.</p>

      {message && (
        <RequestErrorState message={message} onRetry={() => setRevision((value) => value + 1)} className="mt-8" />
      )}

      {!data && !message && (
        <p role="status" className="mt-8 text-sm">
          Carregando indicadores...
        </p>
      )}

      {data && (
        <>
          <section className="mt-8 min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-heading text-xl font-semibold">Posição de estoque</h2>
            <dl className="mt-5 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              <div>
                <dt className="text-sm text-muted-foreground">Produtos ativos controlados</dt>
                <dd className="mt-1 text-xl font-semibold">{data.summary.tracked}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Precisam de reposição</dt>
                <dd className="mt-1 text-xl font-semibold">{data.summary.replenishment}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Sem estoque</dt>
                <dd className="mt-1 text-xl font-semibold">{data.summary.outOfStock}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Ativos sem controle</dt>
                <dd className="mt-1 text-xl font-semibold">{data.summary.untracked}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Arquivados com controle</dt>
                <dd className="mt-1 text-xl font-semibold">{data.summary.archived}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Valor estimado em estoque</dt>
                <dd className="mt-1 text-xl font-semibold wrap-anywhere tabular-nums">
                  {formatInventoryCents(data.summary.currentCostInCents)}
                </dd>
              </div>
            </dl>
            <p className="mt-5 text-xs text-muted-foreground">
              O valor considera o custo atual do catálogo e inclui os produtos arquivados com estoque controlado. Não
              representa uma avaliação contábil pelo custo de aquisição.
            </p>
          </section>

          <section className="mt-6 min-w-0 rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="font-heading text-xl font-semibold">Resultado parcial dos materiais</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Últimos 30 dias · {data.profitability.completedOrders} ordens de serviço concluídas.
            </p>
            <dl className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: 'Vendas dos itens com custo', value: formatInventoryCents(data.profitability.salesInCents) },
                { label: 'Custos históricos', value: formatInventoryCents(data.profitability.costInCents) },
                {
                  label: 'Resultado parcial',
                  value:
                    data.profitability.knownItems === 0
                      ? '—'
                      : formatInventoryCents(data.profitability.contributionInCents),
                },
                {
                  label: 'Margem parcial',
                  value: formatContributionMargin(
                    data.profitability.salesInCents,
                    data.profitability.contributionInCents,
                  ),
                },
              ].map((metric) => (
                <div key={metric.label}>
                  <dt className="text-sm text-muted-foreground">{metric.label}</dt>
                  <dd className="mt-1 text-xl font-semibold wrap-anywhere tabular-nums">{metric.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
              {data.profitability.knownItems} itens com custo e {data.profitability.unknownItems} sem custo informado.
              Valores antes de descontos, mão de obra, impostos e outras despesas. Não são lucro líquido nem
              recebimentos de caixa.
            </p>
          </section>
        </>
      )}

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-semibold">Produtos e reposição</h2>
          {!message && (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={() => setRevision((value) => value + 1)}
            >
              Atualizar
            </Button>
          )}
        </div>
        <div role="group" aria-label="Filtros de estoque" className="mt-4 flex flex-wrap gap-2">
          {filters.map((option) => (
            <Button
              key={option.value}
              type="button"
              variant={filter === option.value ? 'default' : 'outline'}
              aria-pressed={filter === option.value}
              className="min-h-11"
              onClick={() => {
                setFilter(option.value);
                setPage(1);
              }}
            >
              {option.label}
            </Button>
          ))}
        </div>
        {data && (
          <>
            {data.items.length === 0 ? (
              <p className="mt-5 rounded-xl border border-border p-5 text-sm text-muted-foreground">
                Nenhum produto encontrado para este filtro.
              </p>
            ) : (
              <div className="mt-4 min-w-0">
                <ResponsiveTable label="Estoque">
                  <table className="w-full min-w-180 border-collapse text-sm">
                    <caption className="sr-only">Estoque</caption>
                    <thead>
                      <tr className="border-b border-border bg-muted/30 text-xs text-muted-foreground">
                        <th scope="col" className="px-4 py-3 text-left">
                          Produto
                        </th>
                        <th scope="col" className="px-4 py-3 text-left">
                          Unidade
                        </th>
                        <th scope="col" className="px-4 py-3 text-right tabular-nums">
                          Saldo
                        </th>
                        <th scope="col" className="px-4 py-3 text-right tabular-nums">
                          Mínimo
                        </th>
                        <th scope="col" className="px-4 py-3 text-left">
                          Situação
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {data.items.map((item) => (
                        <tr key={item.productId}>
                          <td className="px-4 py-3">
                            <Link href={`/products-catalog/${item.productId}`} className="font-medium hover:underline">
                              {item.name}
                            </Link>
                            {item.sku && <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>}
                          </td>
                          <td className="px-4 py-3">{getProductUnitLabel(item.unit)}</td>
                          <td className="px-4 py-3 text-right tabular-nums">
                            {item.enabled ? formatQuantity(item.balanceInThousandths) : '—'}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums">
                            {item.enabled ? formatQuantity(item.minimumInThousandths) : '—'}
                          </td>
                          <td className="px-4 py-3">{getInventoryOverviewStatus(item)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </ResponsiveTable>
              </div>
            )}
            <ListPagination
              page={page}
              hasMore={data.hasMore}
              onPrevious={() => setPage((value) => Math.max(1, value - 1))}
              onNext={() => setPage((value) => value + 1)}
            />
          </>
        )}
      </section>
    </div>
  );
}
