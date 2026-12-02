import type { ComponentProps } from 'react';

import { ListSearchToolbar } from '@/components/listSearchToolbar';
import type { CatalogServiceStatus } from '@/modules/serviceCatalog/types/catalogService.types';

const statuses: { value: CatalogServiceStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Ativos' },
  { value: 'ARCHIVED', label: 'Arquivados' },
  { value: 'ALL', label: 'Todos' },
];

interface CatalogServicesToolbarProps {
  searchDraft: string;
  search: string;
  status: CatalogServiceStatus;
  onSearchDraftChange: (value: string) => void;
  onSubmitSearch: NonNullable<ComponentProps<'form'>['onSubmit']>;
  onClearSearch: () => void;
  onStatusChange: (status: CatalogServiceStatus) => void;
}

export function CatalogServicesToolbar({
  searchDraft,
  search,
  status,
  onSearchDraftChange,
  onSubmitSearch,
  onClearSearch,
  onStatusChange,
}: CatalogServicesToolbarProps) {
  return (
    <ListSearchToolbar
      searchLabel="Buscar serviços"
      statusLabel="Status dos serviços"
      placeholder="Buscar serviço..."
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
