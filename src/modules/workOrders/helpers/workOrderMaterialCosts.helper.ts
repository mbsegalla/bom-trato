import type { WorkOrderItem } from '../types/workOrder.types';

export function calculateMaterialCosts(items: readonly WorkOrderItem[]) {
  let knownCost = 0n;
  let knownRevenue = 0;
  let knownCount = 0;

  for (const item of items) {
    if (item.unitCostInCents === null || item.unitCostInCents === undefined) {
      continue;
    }

    knownCost += (BigInt(item.unitCostInCents) * BigInt(item.quantityInThousandths) + 500n) / 1000n;
    knownRevenue += item.totalInCents;
    knownCount++;
  }

  const costInCents = Number(knownCost);
  const contributionInCents = knownRevenue - costInCents;

  return {
    costInCents,
    revenueInCents: knownRevenue,
    contributionInCents,
    margin: knownRevenue === 0 ? null : contributionInCents / knownRevenue,
    knownCount,
    unknownCount: items.length - knownCount,
  };
}
