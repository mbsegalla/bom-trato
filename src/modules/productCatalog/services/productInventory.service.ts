import { authenticatedFetch, SessionError } from '@/modules/auth/services/session.service';

import {
  inventoryMovementResponseSchema,
  inventoryMovementsResponseSchema,
  productInventoryResponseSchema,
} from '../schemas/productInventory.schema';

function inventoryPath(organizationId: string, productId: string): string {
  return `/api/organizations/${encodeURIComponent(organizationId)}/products/${encodeURIComponent(productId)}/inventory`;
}

async function readResponse(response: Response): Promise<unknown> {
  if (response.status === 401) {
    throw new SessionError('Sua sessão expirou. Entre novamente.', 401);
  }

  if (response.status === 409) {
    throw new Error('Operação não permitida. Confira o saldo, a configuração e a situação do produto.');
  }

  if (!response.ok) {
    throw new Error('Não foi possível realizar a operação de estoque. Tente novamente.');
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
