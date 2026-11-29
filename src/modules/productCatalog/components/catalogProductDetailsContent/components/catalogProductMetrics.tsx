import { getProductUnitLabel } from '@/modules/productCatalog/constants/catalogProduct.constants';
import { formatProductMargin } from '@/modules/productCatalog/helpers/productMargin.helper';
import type { CatalogProduct } from '@/modules/productCatalog/types/catalogProduct.types';
import { formatBrlCurrency } from '@/shared/formatters/currency.formatter';

export function CatalogProductMetrics({ product }: { product: CatalogProduct }) {
  const metrics = [
    { label: 'Preço de custo', value: formatBrlCurrency(product.costAmountInCents) },
    { label: 'Preço de venda', value: formatBrlCurrency(product.amountInCents) },
    { label: 'Lucro bruto unitário', value: formatBrlCurrency(product.amountInCents - product.costAmountInCents) },
    { label: 'Margem bruta', value: formatProductMargin(product.amountInCents, product.costAmountInCents) },
  ];

  return (
    <section className="mt-8 rounded-2xl border border-border bg-card p-6">
      <dl className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label}>
            <dt className="text-sm text-muted-foreground">{metric.label}</dt>
            <dd className="mt-1 text-xl font-semibold">{metric.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">
        Unidade: {getProductUnitLabel(product.unit)}. Margem antes de impostos, taxas e outras despesas.
      </p>
    </section>
  );
}
