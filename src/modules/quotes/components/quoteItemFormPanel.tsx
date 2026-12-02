'use client';

import { LoaderCircle, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { InlineOptionsSkeleton } from '@/components/skeletons/dataLoadingSkeletons';
import { FormPanel, FormPanelBody, FormPanelFooter } from '@/components/formPanel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { SessionError } from '@/modules/auth/services/session.service';
import { listCatalogProducts } from '@/modules/productCatalog/services/catalogProduct.service';
import type { CatalogProductPage } from '@/modules/productCatalog/types/catalogProduct.types';
import { getServiceUnitLabel, serviceUnitOptions } from '@/modules/serviceCatalog/constants/catalogService.constants';
import { listCatalogServices } from '@/modules/serviceCatalog/services/catalogService.service';
import type { CatalogServicePage } from '@/modules/serviceCatalog/types/catalogService.types';
import { formatBrlCurrency, formatBrlCurrencyInput } from '@/shared/formatters/currency.formatter';
import { formatQuantity } from '@/shared/formatters/quantity.formatter';

import {
  catalogQuoteItemFormSchema,
  customQuoteItemFormSchema,
  productQuoteItemFormSchema,
} from '../schemas/quote.schema';
import { addQuoteItem, replaceQuoteItem } from '../services/quote.service';
import type { Quote, QuoteItem, QuoteItemMutationInput } from '../types/quote.types';

interface QuoteItemFormPanelProps {
  quote: Quote;
  item?: QuoteItem;
  onClose(): void;
  onSaved(quote: Quote): void;
}

interface CatalogState {
  requestKey: string;
  data: CatalogServicePage | CatalogProductPage;
}

type ItemMode = 'CATALOG' | 'PRODUCT' | 'CUSTOM';

export function QuoteItemFormPanel({ quote, item, onClose, onSaved }: QuoteItemFormPanelProps) {
  const router = useRouter();

  const submittingRef = useRef(false);

  const [mode, setMode] = useState<ItemMode>(
    item?.catalogProductId ? 'PRODUCT' : item?.catalogServiceId ? 'CATALOG' : item ? 'CUSTOM' : 'CATALOG',
  );
  const [searchDraft, setSearchDraft] = useState('');
  const [search, setSearch] = useState('');
  const [catalogState, setCatalogState] = useState<CatalogState | null>(null);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});

  const requestKey = `${quote.organizationId}:${mode}:${search}`;

  const loadCatalog = mode !== 'CUSTOM' && item === undefined;

  useEffect(() => {
    if (!loadCatalog) {
      return;
    }

    let active = true;

    const listCatalog = mode === 'PRODUCT' ? listCatalogProducts : listCatalogServices;

    void listCatalog(quote.organizationId, {
      page: 1,
      limit: 100,
      status: 'ACTIVE',
      search,
    })
      .then((result) => {
        if (!active) {
          return;
        }

        setCatalogError(null);

        setCatalogState({
          requestKey,
          data: result,
        });
      })
      .catch((cause: unknown) => {
        if (!active) {
          return;
        }

        if (cause instanceof SessionError && cause.status === 401) {
          router.replace('/login');
          return;
        }

        setCatalogError(cause instanceof Error ? cause.message : 'Não foi possível carregar o catálogo.');
      });

    return () => {
      active = false;
    };
  }, [loadCatalog, mode, quote.organizationId, requestKey, router, search]);

  const catalogItems = catalogState?.requestKey === requestKey ? catalogState.data.items : null;

  const handleSubmit: NonNullable<ComponentProps<'form'>['onSubmit']> = async (event) => {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    const data = new FormData(event.currentTarget);

    let input: QuoteItemMutationInput;

    if (mode === 'PRODUCT') {
      const parsed = productQuoteItemFormSchema.safeParse({
        catalogProductId: item?.catalogProductId ?? String(data.get('catalogProductId') ?? ''),
        quantity: String(data.get('quantity') ?? ''),
      });

      if (!parsed.success) {
        const errors = parsed.error.flatten().fieldErrors;

        setFieldErrors({
          catalogProductId: errors.catalogProductId?.[0],
          quantity: errors.quantity?.[0],
        });

        return;
      }

      input = { version: quote.version, ...parsed.data };
    } else if (mode === 'CATALOG') {
      const parsed = catalogQuoteItemFormSchema.safeParse({
        catalogServiceId: item?.catalogServiceId ?? String(data.get('catalogServiceId') ?? ''),
        quantity: String(data.get('quantity') ?? ''),
      });

      if (!parsed.success) {
        const errors = parsed.error.flatten().fieldErrors;

        setFieldErrors({
          catalogServiceId: errors.catalogServiceId?.[0],
          quantity: errors.quantity?.[0],
        });

        return;
      }

      input = {
        version: quote.version,
        catalogServiceId: parsed.data.catalogServiceId,
        quantity: parsed.data.quantity,
      };
    } else {
      const parsed = customQuoteItemFormSchema.safeParse({
        name: String(data.get('name') ?? ''),
        description: String(data.get('description') ?? ''),
        unit: String(data.get('unit') ?? ''),
        quantity: String(data.get('quantity') ?? ''),
        unitAmountInCents: String(data.get('unitAmountInCents') ?? ''),
      });

      if (!parsed.success) {
        const errors = parsed.error.flatten().fieldErrors;

        setFieldErrors({
          name: errors.name?.[0],
          description: errors.description?.[0],
          unit: errors.unit?.[0],
          quantity: errors.quantity?.[0],
          unitAmountInCents: errors.unitAmountInCents?.[0],
        });

        return;
      }

      input = {
        version: quote.version,
        quantity: parsed.data.quantity,
        custom: {
          name: parsed.data.name,
          description: parsed.data.description,
          unit: parsed.data.unit,
          unitAmountInCents: parsed.data.unitAmountInCents,
        },
      };
    }

    submittingRef.current = true;

    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const updated =
        item === undefined
          ? await addQuoteItem(quote.organizationId, quote.id, input)
          : await replaceQuoteItem(quote.organizationId, quote.id, item.id, input);

      toast.success(item === undefined ? 'Item adicionado ao orçamento.' : 'Item atualizado com sucesso.');

      onSaved(updated);
      onClose();
    } catch (cause: unknown) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível salvar o item.';

      setError(message);
      toast.error(message);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <FormPanel
      title={item ? 'Editar item' : 'Adicionar item'}
      description="Selecione um serviço, produto ou item personalizado."
      submitting={submitting}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 min-w-0 flex-1 flex-col">
        <fieldset disabled={submitting} className="flex min-h-0 min-w-0 flex-1 flex-col">
          <FormPanelBody>
            {!item && (
              <div role="group" aria-label="Tipo de item" className="grid gap-1 rounded-xl bg-muted p-1 sm:grid-cols-3">
                <Button
                  type="button"
                  variant={mode === 'CATALOG' ? 'default' : 'ghost'}
                  aria-pressed={mode === 'CATALOG'}
                  onClick={() => setMode('CATALOG')}
                  className="min-h-11 cursor-pointer"
                >
                  Do catálogo
                </Button>

                <Button
                  type="button"
                  variant={mode === 'PRODUCT' ? 'default' : 'ghost'}
                  aria-pressed={mode === 'PRODUCT'}
                  onClick={() => setMode('PRODUCT')}
                  className="min-h-11 cursor-pointer"
                >
                  Produtos
                </Button>

                <Button
                  type="button"
                  variant={mode === 'CUSTOM' ? 'default' : 'ghost'}
                  aria-pressed={mode === 'CUSTOM'}
                  onClick={() => setMode('CUSTOM')}
                  className="min-h-11 cursor-pointer"
                >
                  Personalizado
                </Button>
              </div>
            )}

            {mode !== 'CUSTOM' && item ? (
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <p className="font-medium">{item.name}</p>

                <p className="mt-1 text-sm text-muted-foreground">
                  {getServiceUnitLabel(item.unit)} · {formatBrlCurrency(item.unitAmountInCents)}
                </p>
              </div>
            ) : mode !== 'CUSTOM' ? (
              <>
                <div className="space-y-2">
                  <Label>Buscar no catálogo</Label>

                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                      />

                      <Input
                        value={searchDraft}
                        onChange={(event) => setSearchDraft(event.target.value)}
                        className="h-11 rounded-xl pl-10"
                        placeholder={mode === 'PRODUCT' ? 'Buscar produto ou SKU...' : 'Buscar serviço...'}
                      />
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSearch(searchDraft.trim())}
                      className="cursor-pointer"
                    >
                      Buscar
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor={mode === 'PRODUCT' ? 'quote-catalog-product' : 'quote-catalog-service'}>
                    {mode === 'PRODUCT' ? 'Produto *' : 'Serviço *'}
                  </Label>

                  {!catalogItems ? (
                    <InlineOptionsSkeleton />
                  ) : catalogItems.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {mode === 'PRODUCT' ? 'Nenhum produto ativo encontrado.' : 'Nenhum serviço ativo encontrado.'}
                    </p>
                  ) : (
                    <select
                      key={requestKey}
                      id={mode === 'PRODUCT' ? 'quote-catalog-product' : 'quote-catalog-service'}
                      name={mode === 'PRODUCT' ? 'catalogProductId' : 'catalogServiceId'}
                      defaultValue=""
                      className="h-12 w-full cursor-pointer rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <option value="" disabled>
                        {mode === 'PRODUCT' ? 'Selecione um produto' : 'Selecione um serviço'}
                      </option>

                      {catalogItems.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.name} · {formatBrlCurrency(service.amountInCents)}
                        </option>
                      ))}
                    </select>
                  )}

                  {catalogError && <p className="text-sm text-destructive">{catalogError}</p>}

                  {fieldErrors.catalogProductId && (
                    <p className="text-sm text-destructive">{fieldErrors.catalogProductId}</p>
                  )}

                  {fieldErrors.catalogServiceId && (
                    <p className="text-sm text-destructive">{fieldErrors.catalogServiceId}</p>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="quote-custom-name">Nome *</Label>

                  <Input
                    id="quote-custom-name"
                    name="name"
                    defaultValue={item?.name ?? ''}
                    maxLength={100}
                    className="h-12 rounded-xl"
                  />

                  {fieldErrors.name && <p className="text-sm text-destructive">{fieldErrors.name}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quote-custom-description">Descrição</Label>

                  <Textarea
                    id="quote-custom-description"
                    name="description"
                    defaultValue={item?.description ?? ''}
                    maxLength={2000}
                    className="min-h-28 rounded-xl"
                  />

                  {fieldErrors.description && <p className="text-sm text-destructive">{fieldErrors.description}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quote-custom-unit">Unidade *</Label>

                  <select
                    id="quote-custom-unit"
                    name="unit"
                    defaultValue={item?.unit ?? 'SERVICE'}
                    className="h-12 w-full rounded-xl border border-input bg-background px-3 text-sm"
                  >
                    {serviceUnitOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quote-custom-value">Valor unitário *</Label>

                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground">
                      R$
                    </span>

                    <Input
                      id="quote-custom-value"
                      name="unitAmountInCents"
                      inputMode="decimal"
                      defaultValue={item ? formatBrlCurrencyInput(item.unitAmountInCents) : ''}
                      placeholder="0,00"
                      className="h-12 rounded-xl pl-11"
                    />
                  </div>

                  {fieldErrors.unitAmountInCents && (
                    <p className="text-sm text-destructive">{fieldErrors.unitAmountInCents}</p>
                  )}
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="quote-item-quantity">Quantidade *</Label>

              <Input
                id="quote-item-quantity"
                name="quantity"
                inputMode="decimal"
                defaultValue={item ? formatQuantity(item.quantityInThousandths) : '1'}
                placeholder="1"
                className="h-12 rounded-xl"
              />

              <p className="text-xs text-muted-foreground">Você pode usar até 3 casas decimais, por exemplo: 1,5.</p>

              {fieldErrors.quantity && <p className="text-sm text-destructive">{fieldErrors.quantity}</p>}
            </div>

            {error && (
              <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                {error}
              </p>
            )}
          </FormPanelBody>

          <FormPanelFooter>
            <Button type="button" variant="outline" disabled={submitting} onClick={onClose} className="cursor-pointer">
              Cancelar
            </Button>

            <Button type="submit" disabled={submitting} className="cursor-pointer">
              {submitting && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}

              {item ? 'Salvar item' : 'Adicionar item'}
            </Button>
          </FormPanelFooter>
        </fieldset>
      </form>
    </FormPanel>
  );
}
