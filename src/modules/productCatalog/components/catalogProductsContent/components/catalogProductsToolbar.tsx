import { Search } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { TabButton } from '@/components/ui/tabButton';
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
    <>
      <div className="flex flex-col gap-5 border-y border-border py-4 xl:flex-row xl:items-center xl:justify-between">
        <form onSubmit={onSubmitSearch} className="flex w-full max-w-xl gap-2">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />

            <Input
              type="search"
              value={searchDraft}
              onChange={(event) => onSearchDraftChange(event.target.value)}
              placeholder="Buscar nome ou SKU..."
              maxLength={100}
              className="h-10 pl-9"
            />
          </div>

          <Button type="submit" variant="outline" className="h-10 cursor-pointer">
            Buscar
          </Button>
        </form>

        <div role="group" aria-label="Status dos produtos" className="flex flex-wrap gap-x-5 gap-y-2">
          {statuses.map((item) => (
            <TabButton
              key={item.value}
              type="button"
              size="sm"
              active={status === item.value}
              aria-pressed={status === item.value}
              onClick={() => onStatusChange(item.value)}
            >
              {item.label}
            </TabButton>
          ))}
        </div>
      </div>

      {search && (
        <div className="flex items-center gap-2 border-b border-border py-3 text-sm text-muted-foreground">
          <span>
            Resultados para <strong className="font-medium text-foreground">“{search}”</strong>
          </span>

          <Button type="button" variant="link" size="sm" onClick={onClearSearch} className="h-auto cursor-pointer p-0">
            Limpar busca
          </Button>
        </div>
      )}
    </>
  );
}
