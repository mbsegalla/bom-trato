'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { SessionError } from '@/modules/auth/services/session.service';
import { formatQuantity } from '@/shared/formatters/quantity.formatter';

import { getProductUnitLabel } from '../../../constants/catalogProduct.constants';
import { canReverseMovement } from '../../../helpers/inventoryMovement.helper';
import { parseInventoryQuantity } from '../../../helpers/inventoryQuantity.helper';
import type { InventoryMovement, ProductInventory } from '../../../schemas/productInventory.schema';
import {
  configureProductInventory,
  getProductInventory,
  InventoryRequestError,
  listInventoryMovements,
  moveProductInventory,
  reverseInventoryMovement,
} from '../../../services/productInventory.service';
import type { CatalogProduct } from '../../../types/catalogProduct.types';

const fieldClass = 'min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm';

interface InventoryView {
  inventory: ProductInventory;
  items: InventoryMovement[];
  hasMore: boolean;
  requestKey: string;
}

export function ProductInventorySection({
  organizationId,
  product,
}: {
  organizationId: string;
  product: CatalogProduct;
}) {
  const router = useRouter();
  const [view, setView] = useState<InventoryView | null>(null);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState<{ key: string; message: string } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [settings, setSettings] = useState<{ enabled: boolean; minimum: string } | null>(null);
  const [direction, setDirection] = useState<'IN' | 'OUT'>('IN');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [reversing, setReversing] = useState<InventoryMovement | null>(null);
  const [reversalReason, setReversalReason] = useState('');
  const reversalPending = useRef<{ movementId: string; requestId: string; reason: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const pending = useRef<{ requestId: string; deltaInThousandths: number; reason: string } | null>(null);
  const requestKey = `${organizationId}:${product.id}:${page}:${revision}`;
  const archived = product.archivedAt !== null;

  useEffect(() => {
    let active = true;

    void Promise.all([
      getProductInventory(organizationId, product.id),
      listInventoryMovements(organizationId, product.id, page),
    ])
      .then(([inventory, history]) => {
        if (!active) return;

        setView({ inventory, items: history.items, hasMore: history.hasMore, requestKey });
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
          message: cause instanceof Error ? cause.message : 'Não foi possível carregar o estoque.',
        });
      });

    return () => {
      active = false;
    };
  }, [organizationId, product.id, page, revision, requestKey, router]);

  const current = view?.requestKey === requestKey ? view : null;
  const inventory = current?.inventory;
  const loadError = error?.key === requestKey ? error.message : null;
  const draft = settings ?? {
    enabled: inventory?.enabled ?? false,
    minimum: String((inventory?.minimumInThousandths ?? 0) / 1000),
  };

  async function perform(operation: () => Promise<void>) {
    if (lock.current) return;

    lock.current = true;
    setBusy(true);
    setActionError(null);

    try {
      await operation();
      setPage(1);
      setRevision((value) => value + 1);
    } catch (cause: unknown) {
      if (cause instanceof SessionError && cause.status === 401) {
        router.replace('/login');
        return;
      }

      setActionError(cause instanceof Error ? cause.message : 'Não foi possível salvar a operação.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function saveSettings() {
    const minimum = parseInventoryQuantity(draft.minimum);

    if (minimum === null) {
      setActionError('Informe um estoque mínimo válido, com até três casas decimais.');
      return;
    }

    void perform(async () => {
      await configureProductInventory(organizationId, product.id, {
        enabled: draft.enabled,
        minimumInThousandths: minimum,
      });
      setSettings(null);
      toast.success('Configuração de estoque atualizada.');
    });
  }

  function saveMovement() {
    if (lock.current) return;

    const amount = parseInventoryQuantity(quantity);
    const normalizedReason = reason.trim();

    if (amount === null || amount === 0 || normalizedReason.length < 3 || normalizedReason.length > 500) {
      setActionError('Informe uma quantidade positiva e uma justificativa de 3 a 500 caracteres.');
      return;
    }

    const deltaInThousandths = !archived && direction === 'IN' ? amount : -amount;
    const previous = pending.current;

    if (
      previous !== null &&
      (previous.deltaInThousandths !== deltaInThousandths || previous.reason !== normalizedReason)
    ) {
      setActionError('Repita a movimentação pendente com os mesmos dados antes de registrar outra.');
      return;
    }

    const input = previous ?? {
      requestId: crypto.randomUUID(),
      deltaInThousandths,
      reason: normalizedReason,
    };

    pending.current = input;

    void perform(async () => {
      try {
        await moveProductInventory(organizationId, product.id, input);
      } catch (cause: unknown) {
        if (cause instanceof InventoryRequestError && [400, 403, 404, 409].includes(cause.status)) {
          pending.current = null;
        }

        throw cause;
      }
      pending.current = null;
      setQuantity('');
      setReason('');
      toast.success('Movimentação registrada.');
    });
  }

  function saveReversal() {
    if (lock.current || reversing === null) return;

    const normalizedReason = reversalReason.trim();

    if (normalizedReason.length < 3 || normalizedReason.length > 500) {
      setActionError('Informe uma justificativa de 3 a 500 caracteres para o estorno.');
      return;
    }

    const previous = reversalPending.current;

    if (previous !== null && (previous.movementId !== reversing.id || previous.reason !== normalizedReason)) {
      setActionError('Repita o estorno pendente com a justificativa original.');
      return;
    }

    const input = previous ?? {
      movementId: reversing.id,
      requestId: crypto.randomUUID(),
      reason: normalizedReason,
    };

    reversalPending.current = input;

    void perform(async () => {
      try {
        await reverseInventoryMovement(organizationId, product.id, input.movementId, {
          requestId: input.requestId,
          reason: input.reason,
        });
      } catch (cause: unknown) {
        if (cause instanceof InventoryRequestError && [400, 403, 404, 409].includes(cause.status)) {
          reversalPending.current = null;
        }

        throw cause;
      }

      reversalPending.current = null;
      setReversing(null);
      setReversalReason('');
      toast.success('Movimentação estornada.');
    });
  }

  return (
    <section className="mt-8 min-w-0 rounded-xl border border-border bg-card p-4 sm:p-6">
      <h2 className="font-heading text-xl font-semibold">Estoque</h2>
      <p className="mt-1 text-sm text-muted-foreground">Controle de saldo e histórico de movimentações.</p>

      {loadError && (
        <div className="mt-4">
          <p role="alert" className="text-sm text-destructive">
            {loadError}
          </p>
          <Button type="button" variant="outline" onClick={() => setRevision((value) => value + 1)}>
            Tentar novamente
          </Button>
        </div>
      )}

      {!current && !loadError && (
        <p role="status" className="mt-4 text-sm">
          Carregando estoque...
        </p>
      )}

      {current && inventory && (
        <>
          <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-sm text-muted-foreground">Saldo atual</dt>
              <dd className="text-xl font-semibold tabular-nums">{formatQuantity(inventory.balanceInThousandths)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Estoque mínimo</dt>
              <dd className="text-xl font-semibold tabular-nums">{formatQuantity(inventory.minimumInThousandths)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Situação</dt>
              <dd className="font-medium">
                {!inventory.enabled
                  ? 'Desativado'
                  : inventory.balanceInThousandths === 0
                    ? 'Sem estoque'
                    : inventory.balanceInThousandths <= inventory.minimumInThousandths
                      ? 'Reposição necessária'
                      : 'Disponível'}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-sm text-muted-foreground">Unidade: {getProductUnitLabel(product.unit)}</p>

          {!archived && (
            <form
              className="mt-6 space-y-3 border-t border-border pt-5"
              onSubmit={(event) => {
                event.preventDefault();
                saveSettings();
              }}
            >
              <h3 className="font-medium">Configuração</h3>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={draft.enabled}
                  disabled={busy}
                  onChange={(event) => setSettings({ ...draft, enabled: event.target.checked })}
                />
                Controlar estoque deste produto
              </label>
              <label className="block space-y-1 text-sm">
                Estoque mínimo
                <input
                  className={fieldClass}
                  inputMode="decimal"
                  value={draft.minimum}
                  disabled={busy}
                  onChange={(event) => setSettings({ ...draft, minimum: event.target.value })}
                />
              </label>
              <Button type="submit" disabled={busy}>
                Salvar configuração
              </Button>
            </form>
          )}

          {inventory.enabled && (
            <form
              className="mt-6 space-y-3 border-t border-border pt-5"
              onSubmit={(event) => {
                event.preventDefault();
                saveMovement();
              }}
            >
              <h3 className="font-medium">Registrar movimentação</h3>
              <label className="block space-y-1 text-sm">
                Tipo
                <select
                  className={fieldClass}
                  value={archived ? 'OUT' : direction}
                  disabled={busy || archived}
                  onChange={(event) => setDirection(event.target.value === 'IN' ? 'IN' : 'OUT')}
                >
                  {!archived && <option value="IN">Entrada</option>}
                  <option value="OUT">Saída</option>
                </select>
              </label>
              <label className="block space-y-1 text-sm">
                Quantidade
                <input
                  className={fieldClass}
                  inputMode="decimal"
                  value={quantity}
                  disabled={busy}
                  onChange={(event) => setQuantity(event.target.value)}
                  required
                />
              </label>
              <label className="block space-y-1 text-sm">
                Justificativa
                <textarea
                  className={fieldClass}
                  value={reason}
                  maxLength={500}
                  disabled={busy}
                  onChange={(event) => setReason(event.target.value)}
                  required
                />
              </label>
              <Button type="submit" disabled={busy}>
                Registrar movimentação
              </Button>
            </form>
          )}

          {actionError && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {actionError}
            </p>
          )}

          <div className="mt-6 border-t border-border pt-5">
            <h3 className="font-medium">Histórico de movimentações</h3>
            {current.items.length === 0 && <p className="mt-3 text-sm text-muted-foreground">Nenhuma movimentação.</p>}
            <ul className="mt-3 divide-y divide-border">
              {current.items.map((item) => (
                <li key={item.id} className="flex min-w-0 flex-wrap justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium">
                      {item.deltaInThousandths > 0 ? 'Entrada' : 'Saída'} ·{' '}
                      {formatQuantity(Math.abs(item.deltaInThousandths))}
                    </p>
                    <p className="wrap-anywhere text-muted-foreground">{item.reason}</p>
                    {item.workOrderId && (
                      <Link href={`/work-orders/${item.workOrderId}`} className="text-primary hover:underline">
                        Ordem de serviço
                      </Link>
                    )}
                    {item.reversalOfId && <p className="text-muted-foreground">Estorno de movimentação anterior</p>}
                    {(item.isReversed || current.items.some((entry) => entry.reversalOfId === item.id)) && (
                      <p className="text-muted-foreground">Estornada</p>
                    )}
                    <p className="text-xs text-muted-foreground">{item.createdAt.toLocaleString('pt-BR')}</p>
                  </div>
                  <div className="space-y-2">
                    <p>Saldo após: {formatQuantity(item.balanceInThousandths)}</p>
                    {inventory.enabled && canReverseMovement(item, current.items, archived) && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={busy || reversing !== null}
                        onClick={() => {
                          setReversing(item);
                          setReversalReason('');
                          setActionError(null);
                        }}
                      >
                        Estornar
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            {reversing && (
              <form
                className="mt-4 min-w-0 space-y-3 rounded-xl border border-border p-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  saveReversal();
                }}
              >
                <h4 className="font-medium">Confirmar estorno</h4>
                <p className="text-sm text-muted-foreground">
                  Uma movimentação inversa será registrada para {formatQuantity(Math.abs(reversing.deltaInThousandths))}{' '}
                  {getProductUnitLabel(product.unit)}. O histórico original será preservado.
                </p>
                <label className="block space-y-1 text-sm">
                  Justificativa do estorno
                  <textarea
                    className={fieldClass}
                    value={reversalReason}
                    maxLength={500}
                    disabled={busy}
                    required
                    onChange={(event) => setReversalReason(event.target.value)}
                  />
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      if (reversalPending.current !== null) {
                        setActionError('Confirme o estorno pendente antes de cancelar.');
                        return;
                      }

                      setReversing(null);
                    }}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={busy}>
                    Confirmar estorno
                  </Button>
                </div>
              </form>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={busy || reversing !== null || page === 1}
                onClick={() => setPage((value) => value - 1)}
              >
                Anterior
              </Button>
              <span className="text-sm">Página {page}</span>
              <Button
                type="button"
                variant="outline"
                disabled={busy || reversing !== null || !current.hasMore}
                onClick={() => setPage((value) => value + 1)}
              >
                Próxima
              </Button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
