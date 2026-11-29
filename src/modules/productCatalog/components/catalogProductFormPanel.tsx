'use client';

import { LoaderCircle, StickyNote, Tag, X } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatBrlCurrencyInput, formatBrlCurrencyInputValue } from '@/shared/formatters/currency.formatter';

import { productUnitOptions } from '../constants/catalogProduct.constants';
import { catalogProductFormSchema } from '../schemas/catalogProduct.schema';
import { createCatalogProduct, updateCatalogProduct } from '../services/catalogProduct.service';
import type { CatalogProduct, CatalogProductInput } from '../types/catalogProduct.types';

interface CatalogProductFormPanelProps {
  organizationId: string;
  product?: CatalogProduct;
  onClose(): void;
  onSaved(): void;
}

type CatalogProductFieldErrors = Partial<Record<keyof CatalogProductInput, string>>;

function firstError(errors: string[] | undefined): string | undefined {
  return errors?.[0];
}

export function CatalogProductFormPanel({ organizationId, product, onClose, onSaved }: CatalogProductFormPanelProps) {
  const submittingRef = useRef(false);

  const [submitting, setSubmitting] = useState(false);
  const [amount, setAmount] = useState(product === undefined ? '' : formatBrlCurrencyInput(product.amountInCents));
  const [cost, setCost] = useState(product === undefined ? '' : formatBrlCurrencyInput(product.costAmountInCents));
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<CatalogProductFieldErrors>({});

  const editing = product !== undefined;

  const handleSubmit: NonNullable<ComponentProps<'form'>['onSubmit']> = async (event) => {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    const formData = new FormData(event.currentTarget);

    const parsed = catalogProductFormSchema.safeParse({
      name: String(formData.get('name') ?? ''),
      description: String(formData.get('description') ?? ''),
      unit: String(formData.get('unit') ?? ''),
      amountInCents: String(formData.get('amountInCents') ?? ''),
      sku: String(formData.get('sku') ?? ''),
      costAmountInCents: String(formData.get('costAmountInCents') ?? ''),
    });

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;

      setFieldErrors({
        name: firstError(errors.name),
        description: firstError(errors.description),
        unit: firstError(errors.unit),
        amountInCents: firstError(errors.amountInCents),
        sku: firstError(errors.sku),
        costAmountInCents: firstError(errors.costAmountInCents),
      });

      return;
    }

    submittingRef.current = true;

    setSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      if (editing) {
        await updateCatalogProduct(organizationId, product.id, parsed.data);
      } else {
        await createCatalogProduct(organizationId, parsed.data);
      }

      toast.success(editing ? 'Produto atualizado com sucesso.' : 'Produto cadastrado com sucesso.');

      onSaved();
      onClose();
    } catch (cause: unknown) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível salvar o produto.';

      setError(message);
      toast.error(message);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex justify-end bg-foreground/20 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="catalog-product-form-title"
        className="flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-border bg-background shadow-xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div>
            <h2 id="catalog-product-form-title" className="font-heading text-2xl font-semibold tracking-tight">
              {editing ? 'Editar produto' : 'Novo produto'}
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              {editing
                ? 'Atualize os dados e valores do produto.'
                : 'Cadastre um produto ou material utilizado no seu negócio.'}
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Fechar"
            disabled={submitting}
            onClick={onClose}
            className="cursor-pointer"
          >
            <X aria-hidden="true" className="size-5" />
          </Button>
        </header>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <fieldset disabled={submitting} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
              <div className="space-y-2">
                <Label htmlFor="catalog-product-name">Nome *</Label>

                <div className="relative">
                  <Tag
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  />

                  <Input
                    id="catalog-product-name"
                    name="name"
                    defaultValue={product?.name ?? ''}
                    autoFocus
                    maxLength={100}
                    placeholder="Ex.: Cabo elétrico"
                    aria-invalid={fieldErrors.name ? true : undefined}
                    className="h-12 rounded-xl pl-11"
                  />
                </div>

                {fieldErrors.name && (
                  <p role="alert" className="text-sm text-destructive">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="catalog-product-description">Descrição</Label>

                <div className="relative">
                  <StickyNote
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 left-3.5 size-4 text-muted-foreground"
                  />

                  <Textarea
                    id="catalog-product-description"
                    name="description"
                    defaultValue={product?.description ?? ''}
                    maxLength={2000}
                    placeholder="Descreva as características deste produto."
                    aria-invalid={fieldErrors.description ? true : undefined}
                    className="min-h-32 rounded-xl pl-11"
                  />
                </div>

                <div className="flex justify-between gap-4">
                  {fieldErrors.description ? (
                    <p role="alert" className="text-sm text-destructive">
                      {fieldErrors.description}
                    </p>
                  ) : (
                    <span />
                  )}

                  <span className="text-xs text-muted-foreground">Máximo de 2000 caracteres</span>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="catalog-product-unit">Unidade *</Label>

                  <Select name="unit" items={productUnitOptions} defaultValue={product?.unit ?? 'UNIT'}>
                    <SelectTrigger
                      id="catalog-product-unit"
                      aria-invalid={fieldErrors.unit ? true : undefined}
                      className="h-12 rounded-xl"
                    >
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent>
                      {productUnitOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {fieldErrors.unit && (
                    <p role="alert" className="text-sm text-destructive">
                      {fieldErrors.unit}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="catalog-product-amount">Preço de venda *</Label>

                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground"
                    >
                      R$
                    </span>

                    <Input
                      id="catalog-product-amount"
                      name="amountInCents"
                      type="text"
                      inputMode="decimal"
                      autoComplete="off"
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      onBlur={() => setAmount((value) => formatBrlCurrencyInputValue(value))}
                      placeholder="0,00"
                      aria-invalid={fieldErrors.amountInCents ? true : undefined}
                      className="h-12 rounded-xl pl-11"
                    />
                  </div>

                  {fieldErrors.amountInCents && (
                    <p role="alert" className="text-sm text-destructive">
                      {fieldErrors.amountInCents}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="catalog-product-sku">SKU</Label>
                  <Input
                    id="catalog-product-sku"
                    name="sku"
                    defaultValue={product?.sku ?? ''}
                    maxLength={60}
                    placeholder="Ex.: CABO-01"
                    aria-invalid={fieldErrors.sku ? true : undefined}
                    className="h-12 rounded-xl"
                  />
                  {fieldErrors.sku && (
                    <p role="alert" className="text-sm text-destructive">
                      {fieldErrors.sku}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="catalog-product-cost">Preço de custo *</Label>
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-muted-foreground"
                    >
                      R$
                    </span>
                    <Input
                      id="catalog-product-cost"
                      name="costAmountInCents"
                      inputMode="decimal"
                      autoComplete="off"
                      value={cost}
                      onChange={(event) => setCost(event.target.value)}
                      onBlur={() => setCost((value) => formatBrlCurrencyInputValue(value))}
                      placeholder="0,00"
                      aria-invalid={fieldErrors.costAmountInCents ? true : undefined}
                      className="h-12 rounded-xl pl-11"
                    />
                  </div>
                  {fieldErrors.costAmountInCents && (
                    <p role="alert" className="text-sm text-destructive">
                      {fieldErrors.costAmountInCents}
                    </p>
                  )}
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm leading-relaxed text-destructive"
                >
                  {error}
                </p>
              )}
            </div>

            <footer className="flex flex-col-reverse gap-3 border-t border-border px-6 py-5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={onClose}
                className="min-h-11 cursor-pointer rounded-xl px-5"
              >
                Cancelar
              </Button>

              <Button type="submit" disabled={submitting} className="min-h-11 cursor-pointer rounded-xl px-5">
                {submitting ? (
                  <>
                    <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                    Salvando...
                  </>
                ) : editing ? (
                  'Salvar alterações'
                ) : (
                  'Cadastrar produto'
                )}
              </Button>
            </footer>
          </fieldset>
        </form>
      </section>
    </div>
  );
}
