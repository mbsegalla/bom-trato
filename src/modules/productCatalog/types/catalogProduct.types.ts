import type { z } from 'zod';

import type {
  catalogProductFormSchema,
  catalogProductSchema,
  catalogProductsResponseSchema,
  catalogProductStatusSchema,
  productUnitSchema,
} from '../schemas/catalogProduct.schema';

export type ProductUnit = z.infer<typeof productUnitSchema>;

export type CatalogProductStatus = z.infer<typeof catalogProductStatusSchema>;

export type CatalogProduct = z.infer<typeof catalogProductSchema>;

export type CatalogProductInput = z.output<typeof catalogProductFormSchema>;

export type CatalogProductPage = z.infer<typeof catalogProductsResponseSchema>;

export interface CatalogProductListParams {
  page: number;
  limit?: number;
  search?: string;
  status: CatalogProductStatus;
}
