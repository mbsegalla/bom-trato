import type { ComponentProps } from 'react';

import { ListSearchToolbar } from '@/components/listSearchToolbar';
import type { CustomerStatus } from '@/modules/customers/types/customer.types';

const statuses: { value: CustomerStatus; label: string }[] = [
  { value: 'ACTIVE', label: 'Ativos' },
  { value: 'ARCHIVED', label: 'Arquivados' },
  { value: 'ALL', label: 'Todos' },
];

interface CustomersToolbarProps {
  searchDraft: string;
  search: string;
  status: CustomerStatus;
  onSearchDraftChange: (value: string) => void;
  onSubmitSearch: NonNullable<ComponentProps<'form'>['onSubmit']>;
  onClearSearch: () => void;
  onStatusChange: (status: CustomerStatus) => void;
}

export function CustomersToolbar({
  searchDraft,
  search,
  status,
  onSearchDraftChange,
  onSubmitSearch,
  onClearSearch,
  onStatusChange,
}: CustomersToolbarProps) {
  return (
    <ListSearchToolbar
      searchLabel="Buscar clientes"
      statusLabel="Status dos clientes"
      placeholder="Buscar por nome..."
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
