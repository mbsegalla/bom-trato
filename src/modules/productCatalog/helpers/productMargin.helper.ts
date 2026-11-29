export function getProductMargin(amountInCents: number, costAmountInCents: number): number | null {
  return amountInCents === 0 ? null : ((amountInCents - costAmountInCents) / amountInCents) * 100;
}

export function formatProductMargin(amountInCents: number, costAmountInCents: number): string {
  const margin = getProductMargin(amountInCents, costAmountInCents);

  return margin === null
    ? '—'
    : new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 2 }).format(margin / 100);
}
