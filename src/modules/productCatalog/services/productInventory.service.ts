import { authenticatedFetch, SessionError } from '@/modules/auth/services/session.service';

import {
  inventoryMovementResponseSchema,
  inventoryMovementsResponseSchema,
  productInventoryResponseSchema,
} from '../schemas/productInventory.schema';

export class InventoryRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function inventoryPath(organizationId: string, productId: string): string {
  return `/api/organizations/${encodeURIComponent(organizationId)}/products/${encodeURIComponent(productId)}/inventory`;
}

async function readResponse(response: Response): Promise<unknown> {
  if (response.status === 401) {
    throw new SessionError('Sua sessão expirou. Entre novamente.', 401);
  }

  if (!response.ok) {
    const payload: { error?: { code?: string } } | undefined = await response.json().catch(() => undefined);

    const messages: Record<string, string> = {
      INSUFFICIENT_INVENTORY: 'Saldo insuficiente para esta movimentação.',
      INVENTORY_ALREADY_REVERSED: 'Esta movimentação já foi estornada. Atualize o histórico.',
      INVENTORY_REVERSAL_NOT_ALLOWED: 'Esta movimentação não permite estorno manual.',
      INVENTORY_DISABLED: 'Ative o controle de estoque antes de movimentar o produto.',
      INVENTORY_NOT_EMPTY: 'Esvazie o estoque antes de desativar o controle.',
      INVENTORY_REQUEST_CONFLICT: 'A solicitação já foi utilizada com outros dados. Confira o histórico.',
      CATALOG_PRODUCT_ARCHIVED: 'O produto está arquivado e não aceita entradas.',
    };

    throw new InventoryRequestError(
      response.status,
      messages[payload?.error?.code ?? ''] ?? 'Não foi possível realizar a operação de estoque. Tente novamente.',
    );
  }

  return response.json();
}

export async function getProductInventory(organizationId: string, productId: string) {
  return productInventoryResponseSchema.parse(
    await readResponse(await authenticatedFetch(inventoryPath(organizationId, productId))),
  );
}

export async function configureProductInventory(
  organizationId: string,
  productId: string,
  input: { enabled: boolean; minimumInThousandths: number },
) {
  const response = await authenticatedFetch(inventoryPath(organizationId, productId), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  return productInventoryResponseSchema.parse(await readResponse(response));
}

export async function listInventoryMovements(organizationId: string, productId: string, page: number) {
  const query = new URLSearchParams({ page: String(page), limit: '10' });
  const response = await authenticatedFetch(`${inventoryPath(organizationId, productId)}/movements?${query}`);

  return inventoryMovementsResponseSchema.parse(await readResponse(response));
}

export async function moveProductInventory(
  organizationId: string,
  productId: string,
  input: { requestId: string; deltaInThousandths: number; reason: string },
) {
  const response = await authenticatedFetch(`${inventoryPath(organizationId, productId)}/movements`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  return inventoryMovementResponseSchema.parse(await readResponse(response));
}

export async function reverseInventoryMovement(
  organizationId: string,
  productId: string,
  movementId: string,
  input: { requestId: string; reason: string },
) {
  const response = await authenticatedFetch(
    `${inventoryPath(organizationId, productId)}/movements/${encodeURIComponent(movementId)}/reverse`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    },
  );

  return inventoryMovementResponseSchema.parse(await readResponse(response));
}
