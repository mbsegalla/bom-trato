import type { ProductUnit } from '../types/catalogProduct.types';

export const productUnitOptions: { value: ProductUnit; label: string }[] = [
  { value: 'UNIT', label: 'Unidade' },
  { value: 'METER', label: 'Metro' },
  { value: 'SQUARE_METER', label: 'Metro quadrado' },
  { value: 'KILOGRAM', label: 'Quilograma' },
  { value: 'LITER', label: 'Litro' },
  { value: 'PACKAGE', label: 'Pacote' },
];

export function getProductUnitLabel(unit: ProductUnit): string {
  return productUnitOptions.find((option) => option.value === unit)?.label ?? unit;
}
