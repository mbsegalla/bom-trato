import type { ServiceUnit } from '../types/catalogService.types';

export const serviceUnitOptions: {
  value: ServiceUnit;
  label: string;
}[] = [
  {
    value: 'SERVICE',
    label: 'Serviço',
  },
  {
    value: 'HOUR',
    label: 'Hora',
  },
  {
    value: 'DAY',
    label: 'Dia',
  },
  {
    value: 'UNIT',
    label: 'Unidade',
  },
  {
    value: 'SQUARE_METER',
    label: 'Metro quadrado',
  },
  { value: 'METER', label: 'Metro' },
  { value: 'KILOGRAM', label: 'Quilograma' },
  { value: 'LITER', label: 'Litro' },
  { value: 'PACKAGE', label: 'Pacote' },
];

export function getServiceUnitLabel(unit: ServiceUnit): string {
  return serviceUnitOptions.find((option) => option.value === unit)?.label ?? unit;
}
