import type { ComponentProps } from 'react';

import { ListSearchToolbar } from '@/components/listSearchToolbar';
import type { CatalogProductStatus } from '@/modules/productCatalog/types/catalogProduct.types';

const statuses: { value: CatalogProductStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Ativos' },
  { value: 'ARCHIVED', label: 'Arquivados' },
  { value: 'ALL', label: 'Todos' },
];

interface CatalogProductsToolbarProps {
  searchDraft: string;
  search: string;
  status: CatalogProductStatus;
  onSearchDraftChange: (value: string) => void;
  onSubmitSearch: NonNullable<ComponentProps<'form'>['onSubmit']>;
  onClearSearch: () => void;
  onStatusChange: (status: CatalogProductStatus) => void;
}

export function CatalogProductsToolbar({
  searchDraft,
  search,
  status,
  onSearchDraftChange,
  onSubmitSearch,
  onClearSearch,
  onStatusChange,
}: CatalogProductsToolbarProps) {
  return (
    <ListSearchToolbar
      searchLabel="Buscar produtos"
      statusLabel="Status dos produtos"
      placeholder="Buscar nome ou SKU..."
      searchDraft={searchDraft}
      search={search}
      status={status}
      statuses={statuses}
      onSearchDraftChange={onSearchDraftChange}
      onSubmitSearch={onSubmitSearch}
      onClearSearch={onClearSearch}
      onStatusChange={onStatusChange}
    />
  );
}
