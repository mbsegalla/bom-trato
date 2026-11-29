'use client';

import { useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';
import { useEffect, useState } from 'react';

import { ListContentSkeleton } from '@/components/skeletons/dataLoadingSkeletons';
import { Button } from '@/components/ui/button';
import { useApp } from '@/modules/app/components/appProvider';
import { SessionError } from '@/modules/auth/services/session.service';
import { CatalogProductFormPanel } from '@/modules/productCatalog/components/catalogProductFormPanel';
import { listCatalogProducts } from '@/modules/productCatalog/services/catalogProduct.service';
import type { CatalogProductPage, CatalogProductStatus } from '@/modules/productCatalog/types/catalogProduct.types';

import { CatalogProductsEmptyState } from './components/catalogProductsEmptyState';
import { CatalogProductsHeader } from './components/catalogProductsHeader';
import { CatalogProductsTable } from './components/catalogProductsTable';
import { CatalogProductsToolbar } from './components/catalogProductsToolbar';

interface CatalogProductListState {
  requestKey: string;
  data: CatalogProductPage;
}

interface CatalogProductListErrorState {
  requestKey: string;
  message: string;
}

export function CatalogProductsContent() {
  const { activeOrganization } = useApp();

  return <OrganizationCatalogProductsContent key={activeOrganization.id} organizationId={activeOrganization.id} />;
}

function OrganizationCatalogProductsContent({ organizationId }: { organizationId: string }) {
  const router = useRouter();
  const [searchDraft, setSearchDraft] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CatalogProductStatus>('ACTIVE');
  const [page, setPage] = useState(1);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [listState, setListState] = useState<CatalogProductListState | null>(null);
  const [errorState, setErrorState] = useState<CatalogProductListErrorState | null>(null);

  const requestKey = `${organizationId}:${page}:${status}:${search}:${refreshVersion}`;

  useEffect(() => {
    let active = true;

    void listCatalogProducts(organizationId, { page, status, search })
      .then((result) => {
        if (!active) return;

        setErrorState(null);
        setListState({ requestKey, data: result });
      })
      .catch((cause: unknown) => {
        if (!active) return;

        if (cause instanceof SessionError && cause.status === 401) {
          router.replace('/login');
          return;
        }

        setErrorState({
          requestKey,
          message: cause instanceof Error ? cause.message : 'Não foi possível carregar seu catálogo.',
        });
      });

    return () => {
      active = false;
    };
  }, [organizationId, page, refreshVersion, requestKey, router, search, status]);

  const data = listState?.requestKey === requestKey ? listState.data : null;
  const error = errorState?.requestKey === requestKey ? errorState.message : null;

  const handleSearch: NonNullable<ComponentProps<'form'>['onSubmit']> = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchDraft.trim());
  };

  function changeStatus(nextStatus: CatalogProductStatus): void {
    if (status === nextStatus) return;

    setPage(1);
    setStatus(nextStatus);
  }

  function handleSaved(): void {
    setPage(1);
    setRefreshVersion((value) => value + 1);
  }

  return (
    <div className="mx-auto max-w-7xl">
      <CatalogProductsHeader onCreate={() => setFormOpen(true)} />

      <section className="mt-8">
        <CatalogProductsToolbar
          searchDraft={searchDraft}
          search={search}
          status={status}
          onSearchDraftChange={setSearchDraft}
          onSubmitSearch={handleSearch}
          onClearSearch={() => {
            setSearchDraft('');
            setSearch('');
            setPage(1);
          }}
          onStatusChange={changeStatus}
        />

        {error ? (
          <div className="border-b border-border py-10 text-center">
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={() => setRefreshVersion((value) => value + 1)}
              className="mt-5 cursor-pointer"
            >
              Tentar novamente
            </Button>
          </div>
        ) : !data ? (
          <ListContentSkeleton columns={6} rows={6} label="Carregando catálogo de produtos" />
        ) : data.items.length === 0 ? (
          <CatalogProductsEmptyState search={search} status={status} onCreate={() => setFormOpen(true)} />
        ) : (
          <CatalogProductsTable
            data={data}
            page={page}
            onPreviousPage={() => setPage((value) => Math.max(1, value - 1))}
            onNextPage={() => setPage((value) => value + 1)}
          />
        )}
      </section>

      {formOpen && (
        <CatalogProductFormPanel
          organizationId={organizationId}
          onClose={() => setFormOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
