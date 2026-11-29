import { z } from 'zod';

import { parseBrlCurrencyToCents } from '@/shared/parses/currency.parser';
import { apiResponseSchema } from '@/shared/schemas/apiResponse.schema';

function nullableText(value: unknown): unknown {
  if (typeof value !== 'string') {
    return value;
  }

  const normalized = value.trim();

  return normalized.length === 0 ? null : normalized;
}

const nullableDescriptionSchema = z.preprocess(
  nullableText,
  z.string().max(2000, 'A descrição deve ter no máximo 2000 caracteres.').nullable(),
);

const amountInCentsSchema = z
  .string()
  .trim()
  .min(1, 'Informe o valor.')
  .transform((value, context) => {
    const amountInCents = parseBrlCurrencyToCents(value);

    if (amountInCents === null) {
      context.addIssue({
        code: 'custom',
        message: 'Informe um valor válido.',
      });

      return z.NEVER;
    }

    return amountInCents;
  })
  .pipe(z.number().int().min(0, 'O valor não pode ser negativo.').max(2147483647, 'O valor informado é muito alto.'));

const skuSchema = z.preprocess(
  (value) => nullableText(typeof value === 'string' ? value.toUpperCase() : value),
  z.string().max(60, 'O SKU deve ter no máximo 60 caracteres.').nullable(),
);

export const productUnitSchema = z.enum(['UNIT', 'METER', 'SQUARE_METER', 'KILOGRAM', 'LITER', 'PACKAGE']);

export const catalogProductStatusSchema = z.enum(['ACTIVE', 'ARCHIVED', 'ALL']);

export const catalogProductSchema = z.object({
  id: z.uuid(),
  organizationId: z.uuid(),
  name: z.string().min(1),
  description: z.string().nullable(),
  unit: productUnitSchema,
  amountInCents: z.number().int().nonnegative(),
  sku: z.string().nullable(),
  costAmountInCents: z.number().int().nonnegative(),
  currency: z.literal('brl'),
  archivedAt: z.coerce.date().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export const catalogProductFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe um nome com pelo menos 2 caracteres.')
    .max(100, 'O nome deve ter no máximo 100 caracteres.'),
  description: nullableDescriptionSchema,
  unit: productUnitSchema,
  amountInCents: amountInCentsSchema,
  sku: skuSchema,
  costAmountInCents: amountInCentsSchema,
});

export const catalogProductsResponseSchema = apiResponseSchema(
  z.object({
    items: z.array(catalogProductSchema),
    page: z.number().int().positive(),
    hasMore: z.boolean(),
  }),
);

export const catalogProductResponseSchema = apiResponseSchema(catalogProductSchema);
