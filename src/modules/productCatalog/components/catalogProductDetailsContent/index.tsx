'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { DetailContentSkeleton } from '@/components/skeletons/dataLoadingSkeletons';
import { Button } from '@/components/ui/button';
import { useApp } from '@/modules/app/components/appProvider';
import { SessionError } from '@/modules/auth/services/session.service';
import { CatalogProductFormPanel } from '@/modules/productCatalog/components/catalogProductFormPanel';
import {
  archiveCatalogProduct,
  getCatalogProduct,
  restoreCatalogProduct,
} from '@/modules/productCatalog/services/catalogProduct.service';
import type { CatalogProduct } from '@/modules/productCatalog/types/catalogProduct.types';

import { CatalogProductArchiveNotice } from './components/catalogProductArchiveNotice';
import { CatalogProductDescription } from './components/catalogProductDescription';
import { CatalogProductDetailsHeader } from './components/catalogProductDetailsHeader';
import { CatalogProductMetrics } from './components/catalogProductMetrics';
import { ProductInventorySection } from './components/productInventorySection';

interface CatalogProductDetailsContentProps {
  productId: string;
}
interface CatalogProductState {
  requestKey: string;
  data: CatalogProduct;
}
interface CatalogProductErrorState {
  requestKey: string;
  message: string;
}

export function CatalogProductDetailsContent({ productId }: CatalogProductDetailsContentProps) {
  const { activeOrganization } = useApp();

  return (
    <OrganizationCatalogProductDetails
      key={`${activeOrganization.id}:${productId}`}
      organizationId={activeOrganization.id}
      productId={productId}
    />
  );
}

function OrganizationCatalogProductDetails({
  organizationId,
  productId,
}: {
  organizationId: string;
  productId: string;
}) {
  const router = useRouter();
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [productState, setProductState] = useState<CatalogProductState | null>(null);
  const [errorState, setErrorState] = useState<CatalogProductErrorState | null>(null);
  const [editing, setEditing] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const requestKey = `${organizationId}:${productId}:${refreshVersion}`;

  useEffect(() => {
    let active = true;

    void getCatalogProduct(organizationId, productId)
      .then((result) => {
        if (!active) return;

        setErrorState(null);
        setProductState({ requestKey, data: result });
      })
      .catch((cause: unknown) => {
        if (!active) return;

        if (cause instanceof SessionError && cause.status === 401) {
          router.replace('/login');
          return;
        }

        setErrorState({
          requestKey,
          message: cause instanceof Error ? cause.message : 'Não foi possível carregar o produto.',
        });
      });

    return () => {
      active = false;
    };
  }, [organizationId, refreshVersion, requestKey, router, productId]);

  const product = productState?.requestKey === requestKey ? productState.data : null;
  const error = errorState?.requestKey === requestKey ? errorState.message : null;

  async function handleRestore(): Promise<void> {
    if (changingStatus) return;

    setChangingStatus(true);
    setActionError(null);

    try {
      await restoreCatalogProduct(organizationId, productId);

      toast.success('Produto restaurado com sucesso.');

      setRefreshVersion((value) => value + 1);
    } catch (cause: unknown) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível restaurar o produto.';

      setActionError(message);
      toast.error(message);
    } finally {
      setChangingStatus(false);
    }
  }

  async function handleArchive(): Promise<void> {
    if (changingStatus) return;

    setChangingStatus(true);
    setActionError(null);

    try {
      await archiveCatalogProduct(organizationId, productId);

      toast.success('Produto arquivado com sucesso.');

      setConfirmArchive(false);
      setRefreshVersion((value) => value + 1);
    } catch (cause: unknown) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível arquivar o produto.';

      setActionError(message);
      toast.error(message);
    } finally {
      setChangingStatus(false);
    }
  }

  if (error) {
    return (
      <div className="mx-auto max-w-7xl">
        <Link
          href="/products-catalog"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Voltar para o catálogo
        </Link>
        <div className="mt-6 rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setRefreshVersion((value) => value + 1)}
            className="mt-5 min-h-11 cursor-pointer rounded-xl"
          >
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  if (!product) return <DetailContentSkeleton label="Carregando produto" />;

  return (
    <div className="mx-auto max-w-7xl">
      <Link
        href="/products-catalog"
        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Voltar para o catálogo
      </Link>

      <CatalogProductDetailsHeader
        product={product}
        changingStatus={changingStatus}
        onEdit={() => setEditing(true)}
        onArchive={() => setConfirmArchive(true)}
        onRestore={() => void handleRestore()}
      />

      {actionError && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm leading-relaxed text-destructive"
        >
          {actionError}
        </p>
      )}

      {confirmArchive && (
        <CatalogProductArchiveNotice
          name={product.name}
          changingStatus={changingStatus}
          onCancel={() => setConfirmArchive(false)}
          onConfirm={() => void handleArchive()}
        />
      )}

      <CatalogProductMetrics product={product} />

      <CatalogProductDescription description={product.description} />

      <ProductInventorySection organizationId={organizationId} product={product} />

      {editing && (
        <CatalogProductFormPanel
          organizationId={organizationId}
          product={product}
          onClose={() => setEditing(false)}
          onSaved={() => setRefreshVersion((value) => value + 1)}
        />
      )}
    </div>
  );
}
