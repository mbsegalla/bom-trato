import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { ListPagination } from '@/components/listPagination';
import { ResponsiveTable } from '@/components/responsiveTable';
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
      <ResponsiveTable label="Produtos">
        <table className="w-full min-w-212 border-collapse">
          <caption className="sr-only">Produtos</caption>
          <thead>
            <tr className="border-b border-border bg-muted/30 text-xs font-medium text-muted-foreground">
              <th scope="col" className="px-3 py-3 text-left sm:px-4">
                Produto
              </th>
              <th scope="col" className="px-3 py-3 text-center sm:px-4">
                Unidade
              </th>
              <th scope="col" className="px-3 py-3 text-right sm:px-4">
                Custo
              </th>
              <th scope="col" className="px-3 py-3 text-right sm:px-4">
                Venda
              </th>
              <th scope="col" className="px-3 py-3 text-right sm:px-4">
                Margem bruta
              </th>
              <th scope="col" className="px-3 py-3 text-center sm:px-4">
                Status
              </th>
              <th scope="col" className="w-14 px-3 py-3 text-center sm:px-4">
                <span className="sr-only">Abrir</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.items.map((product) => (
              <tr key={product.id} className="transition-colors hover:bg-muted/30">
                <td className="px-3 py-3 sm:px-4">
                  <Link
                    href={`/products-catalog/${product.id}`}
                    className="font-medium wrap-break-word hover:text-primary hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {product.name}
                  </Link>
                  {product.sku && <p className="mt-1 text-xs text-muted-foreground">SKU: {product.sku}</p>}
                </td>
                <td className="px-3 py-3 text-center text-sm sm:px-4">{getProductUnitLabel(product.unit)}</td>
                <td className="px-3 py-3 text-right text-sm whitespace-nowrap tabular-nums sm:px-4">
                  {formatBrlCurrency(product.costAmountInCents)}
                </td>
                <td className="px-3 py-3 text-right font-medium whitespace-nowrap tabular-nums sm:px-4">
                  {formatBrlCurrency(product.amountInCents)}
                </td>
                <td className="px-3 py-3 text-right text-sm whitespace-nowrap tabular-nums sm:px-4">
                  {formatProductMargin(product.amountInCents, product.costAmountInCents)}
                </td>
                <td className="px-3 py-3 text-center sm:px-4">
                  {product.archivedAt ? (
                    <span className="inline-flex rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                      Arquivado
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full bg-success-surface px-3 py-1 text-xs font-medium text-success">
                      Ativo
                    </span>
                  )}
                </td>
                <td className="px-3 py-3 text-center sm:px-4">
                  <Link
                    href={`/products-catalog/${product.id}`}
                    aria-label={`Abrir ${product.name}`}
                    className="inline-flex size-11 items-center justify-center rounded-lg hover:bg-muted"
                  >
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ResponsiveTable>
      <ListPagination page={page} hasMore={data.hasMore} onPrevious={onPreviousPage} onNext={onNextPage} />
    </>
  );
}
