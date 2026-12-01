import { authenticatedFetch, SessionError } from '@/modules/auth/services/session.service';

import { type InventoryOverviewFilter, inventoryOverviewResponseSchema } from '../schemas/inventoryOverview.schema';

export async function getInventoryOverview(organizationId: string, page: number, filter: InventoryOverviewFilter) {
  const query = new URLSearchParams({ page: String(page), limit: '20', filter });

  const response = await authenticatedFetch(
    `/api/organizations/${encodeURIComponent(organizationId)}/inventory/overview?${query}`,
  );

  if (response.status === 401) {
    throw new SessionError('Sua sessão expirou. Entre novamente.', 401);
  }

  if (!response.ok) {
    throw new Error('Não foi possível carregar a visão de estoque. Tente novamente.');
  }

  const payload: unknown = await response.json();
  const parsed = inventoryOverviewResponseSchema.safeParse(payload);

  if (!parsed.success) {
    throw new Error('Não foi possível interpretar os indicadores de estoque.');
  }

  return parsed.data;
}
