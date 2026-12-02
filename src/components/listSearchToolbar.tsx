import { Search } from 'lucide-react';
import type { ComponentProps } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import { ListStatusFilter } from './listStatusFilter';

interface ListSearchToolbarProps<T extends string> {
  searchLabel: string;
  statusLabel: string;
  placeholder: string;
  maxSearchLength?: number | null;
  searchDraft: string;
  search: string;
  status: T;
  statuses: readonly { value: T; label: string }[];
  onSearchDraftChange: (value: string) => void;
  onSubmitSearch: NonNullable<ComponentProps<'form'>['onSubmit']>;
  onClearSearch: () => void;
  onStatusChange: (status: T) => void;
}

export function ListSearchToolbar<T extends string>({
  searchLabel,
  statusLabel,
  placeholder,
  maxSearchLength = 100,
  searchDraft,
  search,
  status,
  statuses,
  onSearchDraftChange,
  onSubmitSearch,
  onClearSearch,
  onStatusChange,
}: ListSearchToolbarProps<T>) {
  return (
    <>
      <div className="flex flex-col gap-3 border-y border-border py-3 xl:flex-row xl:items-center xl:justify-between">
        <form role="search" aria-label={searchLabel} onSubmit={onSubmitSearch} className="flex w-full max-w-xl gap-2">
          <div className="relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />

            <Input
              type="search"
              aria-label={searchLabel}
              value={searchDraft}
              onChange={(event) => onSearchDraftChange(event.target.value)}
              placeholder={placeholder}
              maxLength={maxSearchLength ?? undefined}
              className="h-11 pl-9"
            />
          </div>

          <Button type="submit" variant="outline" className="h-11 cursor-pointer px-4">
            Buscar
          </Button>
        </form>

        <ListStatusFilter label={statusLabel} options={statuses} value={status} onChange={onStatusChange} />
      </div>

      {search && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border py-2 text-sm text-muted-foreground">
          <span aria-live="polite" className="min-w-0 wrap-break-word">
            Resultados para <strong className="font-medium text-foreground">“{search}”</strong>
          </span>

          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={onClearSearch}
            className="min-h-11 cursor-pointer p-0"
          >
            Limpar busca
          </Button>
        </div>
      )}
    </>
  );
}
