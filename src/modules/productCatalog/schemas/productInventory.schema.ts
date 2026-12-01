import { z } from 'zod';

import { apiResponseSchema } from '@/shared/schemas/apiResponse.schema';

export const productInventorySchema = z.object({
  productId: z.uuid(),
  enabled: z.boolean(),
  balanceInThousandths: z.number().int().nonnegative(),
  minimumInThousandths: z.number().int().nonnegative(),
});

export const inventoryMovementSchema = z.object({
  id: z.uuid(),
  productId: z.uuid(),
  actorId: z.uuid(),
  workOrderId: z.uuid().nullable().optional(),
  reversalOfId: z.uuid().nullable().optional(),
  isReversed: z.boolean().optional(),
  requestId: z.uuid(),
  deltaInThousandths: z.number().int(),
  balanceInThousandths: z.number().int().nonnegative(),
  reason: z.string(),
  createdAt: z.coerce.date(),
});

export const productInventoryResponseSchema = apiResponseSchema(productInventorySchema);
export const inventoryMovementResponseSchema = apiResponseSchema(inventoryMovementSchema);
export const inventoryMovementsResponseSchema = apiResponseSchema(
  z.object({
    items: z.array(inventoryMovementSchema),
    page: z.number().int().positive(),
    hasMore: z.boolean(),
  }),
);

export type ProductInventory = z.infer<typeof productInventorySchema>;
export type InventoryMovement = z.infer<typeof inventoryMovementSchema>;
