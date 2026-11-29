export function parseInventoryQuantity(value: string): number | null {
  const normalized = value.trim().replace(',', '.');

  if (!/^\d{1,7}(\.\d{1,3})?$/.test(normalized)) {
    return null;
  }

  const [whole, fraction = ''] = normalized.split('.');
  const quantity = Number(whole) * 1000 + Number(fraction.padEnd(3, '0'));

  return quantity <= 2147483647 ? quantity : null;
}
