import type { Metadata } from 'next';

import { CatalogProductsContent } from '@/modules/productCatalog/components/catalogProductsContent';

export const metadata: Metadata = {
  title: 'Catálogo de produtos',
};

export default function ProductsPage() {
  return <CatalogProductsContent />;
}
