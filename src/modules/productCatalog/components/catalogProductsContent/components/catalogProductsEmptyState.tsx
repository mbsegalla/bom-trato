import type { CatalogProductStatus } from '@/modules/productCatalog/types/catalogProduct.types';

interface CatalogProductsEmptyStateProps {
  search: string;
  status: CatalogProductStatus;
}

export function CatalogProductsEmptyState({ search, status }: CatalogProductsEmptyStateProps) {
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
    </div>
  );
}
