import type { Metadata } from 'next';

import { InventoryOverviewContent } from '@/modules/productCatalog/components/inventoryOverviewContent';

export const metadata: Metadata = {
  title: 'Visão de estoque',
};

export default function InventoryOverviewPage() {
  return <InventoryOverviewContent />;
}
