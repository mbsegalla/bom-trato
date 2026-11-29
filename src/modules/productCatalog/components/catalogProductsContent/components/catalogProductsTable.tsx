import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { ListPagination } from '@/components/listPagination';
import { getProductUnitLabel } from '@/modules/productCatalog/constants/catalogProduct.constants';
import { formatProductMargin } from '@/modules/productCatalog/helpers/productMargin.helper';
import type { CatalogProductPage } from '@/modules/productCatalog/types/catalogProduct.types';
import { formatBrlCurrency } from '@/shared/formatters/currency.formatter';

interface CatalogProductsTableProps {
  data: CatalogProductPage;
  page: number;
  onPreviousPage: () => void;
  onNextPage: () => void;
}

export function CatalogProductsTable({ data, page, onPreviousPage, onNextPage }: CatalogProductsTableProps) {
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-240 border-collapse">
          <thead>
            <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
              <th className="px-5 py-3 text-left">Produto</th>
              <th className="px-5 py-3 text-center">Unidade</th>
              <th className="px-5 py-3 text-center">Custo</th>
              <th className="px-5 py-3 text-center">Venda</th>
              <th className="px-5 py-3 text-center">Margem bruta</th>
              <th className="px-5 py-3 text-center">Status</th>
              <th className="w-14 px-5 py-3 text-center">
                <span className="sr-only">Abrir</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.items.map((product) => (
              <tr key={product.id} className="transition-colors hover:bg-muted/30">
                <td className="px-5 py-3.5">
                  <Link
                    href={`/products-catalog/${product.id}`}
                    className="font-medium hover:text-primary hover:underline"
                  >
                    {product.name}
                  </Link>
                  {product.sku && <p className="mt-1 text-xs text-muted-foreground">SKU: {product.sku}</p>}
                </td>
                <td className="px-5 py-3.5 text-center text-sm">{getProductUnitLabel(product.unit)}</td>
                <td className="px-5 py-3.5 text-center text-sm">{formatBrlCurrency(product.costAmountInCents)}</td>
                <td className="px-5 py-3.5 text-center font-medium">{formatBrlCurrency(product.amountInCents)}</td>
                <td className="px-5 py-3.5 text-center text-sm">
                  {formatProductMargin(product.amountInCents, product.costAmountInCents)}
                </td>
                <td className="px-5 py-3.5 text-center text-sm">{product.archivedAt ? 'Arquivado' : 'Ativo'}</td>
                <td className="px-5 py-3.5 text-center">
                  <Link
                    href={`/products-catalog/${product.id}`}
                    aria-label={`Abrir ${product.name}`}
                    className="inline-flex size-8 items-center justify-center rounded-lg hover:bg-muted"
                  >
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ListPagination page={page} hasMore={data.hasMore} onPrevious={onPreviousPage} onNext={onNextPage} />
    </>
  );
}
