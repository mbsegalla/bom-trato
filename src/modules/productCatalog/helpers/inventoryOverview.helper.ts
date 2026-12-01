import type { InventoryOverviewItem } from '../schemas/inventoryOverview.schema';

const integerFormatter = new Intl.NumberFormat('pt-BR');

export function formatInventoryCents(value: string): string {
  const cents = BigInt(value);
  const negative = cents < BigInt(0);
  const absolute = negative ? -cents : cents;
  const whole = integerFormatter.format(absolute / BigInt(100));
  const fraction = String(absolute % BigInt(100)).padStart(2, '0');

  return `${negative ? '-' : ''}R$\u00a0${whole},${fraction}`;
}

export function formatContributionMargin(sales: string, contribution: string): string {
  const revenue = BigInt(sales);

  if (revenue === BigInt(0)) {
    return '—';
  }

  const result = BigInt(contribution);
  const negative = result < BigInt(0);
  const absolute = negative ? -result : result;
  const basisPoints = (absolute * BigInt(10000) + revenue / BigInt(2)) / revenue;
  const whole = integerFormatter.format(basisPoints / BigInt(100));
  const fraction = String(basisPoints % BigInt(100)).padStart(2, '0');

  return `${negative && basisPoints !== BigInt(0) ? '-' : ''}${whole},${fraction}%`;
}

export function getInventoryOverviewStatus(item: InventoryOverviewItem): string {
  if (item.archived) return 'Arquivado';
  if (!item.enabled) return 'Sem controle';
  if (item.balanceInThousandths === 0) return 'Sem estoque';
  if (item.balanceInThousandths <= item.minimumInThousandths) return 'Reposição necessária';

  return 'Disponível';
}
