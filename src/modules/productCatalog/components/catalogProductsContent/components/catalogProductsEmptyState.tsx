import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import type { CatalogProductStatus } from '@/modules/productCatalog/types/catalogProduct.types';

interface CatalogProductsEmptyStateProps {
  search: string;
  status: CatalogProductStatus;
  onCreate: () => void;
}

export function CatalogProductsEmptyState({ search, status, onCreate }: CatalogProductsEmptyStateProps) {
  return (
    <div className="border-b border-border py-10">
      <h2 className="font-heading text-lg font-semibold">
        {search
          ? 'Nenhum produto encontrado'
          : status === 'ARCHIVED'
            ? 'Nenhum produto arquivado'
            : 'Seu catálogo ainda está vazio'}
      </h2>

      <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
        {search
          ? 'Tente outro termo ou limpe a busca para visualizar seus produtos.'
          : status === 'ARCHIVED'
            ? 'Produtos arquivados aparecerão aqui e poderão ser restaurados quando necessário.'
            : 'Cadastre os produtos e materiais utilizados no seu negócio.'}
      </p>

      {!search && status === 'ACTIVE' && (
        <Button type="button" onClick={onCreate} className="mt-5 cursor-pointer">
          <Plus aria-hidden="true" className="size-4" />
          Cadastrar produto
        </Button>
      )}
    </div>
  );
}
