import { SearchX } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface FilteredListEmptyStateProps {
  title: string;
  onClear: () => void;
}

export function FilteredListEmptyState({ title, onClear }: FilteredListEmptyStateProps) {
  return (
    <div className="border-b border-border py-10">
      <SearchX aria-hidden="true" className="size-6 text-muted-foreground" />

      <h2 className="mt-3 font-heading text-lg font-semibold">{title}</h2>

      <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Nenhum resultado corresponde aos filtros selecionados. Altere os filtros para visualizar outros registros.
      </p>

      <Button type="button" variant="outline" onClick={onClear} className="mt-5 min-h-11 cursor-pointer">
        Limpar filtros
      </Button>
    </div>
  );
}
