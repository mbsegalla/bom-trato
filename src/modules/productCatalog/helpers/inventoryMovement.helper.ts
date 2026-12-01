import type { InventoryMovement } from '../schemas/productInventory.schema';

export function canReverseMovement(
  movement: InventoryMovement,
  visibleMovements: readonly InventoryMovement[],
  archived: boolean,
): boolean {
  return (
    !movement.workOrderId &&
    !movement.reversalOfId &&
    !movement.isReversed &&
    !visibleMovements.some((item) => item.reversalOfId === movement.id) &&
    (!archived || movement.deltaInThousandths > 0)
  );
}
