import type { Metadata } from 'next';

import { CatalogProductDetailsContent } from '@/modules/productCatalog/components/catalogProductDetailsContent';

export const metadata: Metadata = {
  title: 'Produto',
};

interface CatalogProductDetailsPageProps {
  params: Promise<{ productId: string }>;
}

export default async function CatalogProductDetailsPage({ params }: CatalogProductDetailsPageProps) {
  const { productId } = await params;

  return <CatalogProductDetailsContent productId={productId} />;
}
