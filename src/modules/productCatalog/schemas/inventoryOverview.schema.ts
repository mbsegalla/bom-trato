import { z } from 'zod';

import { apiResponseSchema } from '@/shared/schemas/apiResponse.schema';

import { productUnitSchema } from './catalogProduct.schema';

const nonnegativeInteger = z.number().int().nonnegative();
const nonnegativeCents = z.string().regex(/^\d+$/);
const signedCents = z.string().regex(/^-?\d+$/);

export const inventoryOverviewFilterSchema = z.enum(['ALL', 'REPLENISH', 'UNTRACKED', 'ARCHIVED']);

export const inventoryOverviewItemSchema = z.object({
  productId: z.uuid(),
  name: z.string(),
  sku: z.string().nullable(),
  unit: productUnitSchema,
  enabled: z.boolean(),
  archived: z.boolean(),
  balanceInThousandths: nonnegativeInteger,
  minimumInThousandths: nonnegativeInteger,
});

export const inventoryOverviewSchema = z.object({
  summary: z.object({
    tracked: nonnegativeInteger,
    replenishment: nonnegativeInteger,
    outOfStock: nonnegativeInteger,
    untracked: nonnegativeInteger,
    archived: nonnegativeInteger,
    currentCostInCents: nonnegativeCents,
  }),
  profitability: z.object({
    from: z.coerce.date(),
    to: z.coerce.date(),
    completedOrders: nonnegativeInteger,
    knownItems: nonnegativeInteger,
    unknownItems: nonnegativeInteger,
    salesInCents: nonnegativeCents,
    costInCents: nonnegativeCents,
    contributionInCents: signedCents,
  }),
  items: z.array(inventoryOverviewItemSchema),
  page: z.number().int().positive(),
  hasMore: z.boolean(),
});

export const inventoryOverviewResponseSchema = apiResponseSchema(inventoryOverviewSchema);

export type InventoryOverviewFilter = z.infer<typeof inventoryOverviewFilterSchema>;
export type InventoryOverviewItem = z.infer<typeof inventoryOverviewItemSchema>;
export type InventoryOverview = z.infer<typeof inventoryOverviewSchema>;
